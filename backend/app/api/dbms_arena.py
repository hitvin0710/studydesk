"""Isolated SQL execution and Qwen review for the DBMS coding arena."""
import json
import re
import sqlite3
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from app.core.config import settings
from app.services.local_ai import OllamaChatClient
from app.services.ollama import OllamaUnavailableError

router = APIRouter(prefix="/dbms-arena", tags=["dbms-arena"])

SCHEMAS = {
 "hospital": """
 CREATE TABLE patient(pid INTEGER PRIMARY KEY,pname TEXT,age INTEGER,city TEXT);
 CREATE TABLE doctor(did INTEGER PRIMARY KEY,dname TEXT,specialty TEXT,consult_fee INTEGER);
 CREATE TABLE appointment(pid INTEGER,did INTEGER,fee INTEGER,app_date TEXT,PRIMARY KEY(pid,did,app_date),FOREIGN KEY(pid) REFERENCES patient(pid),FOREIGN KEY(did) REFERENCES doctor(did));
 INSERT INTO patient VALUES (1,'Arjun',34,'Hyderabad'),(2,'Priya',28,'Hyderabad'),(3,'Ramesh',55,'Chennai'),(4,'Meera',42,'Bangalore');
 INSERT INTO doctor VALUES (201,'Dr. Rao','Cardiology',1500),(202,'Dr. Khan','Cardiology',1200),(203,'Dr. Iyer','Orthopedics',2000),(204,'Dr. Nair','Dermatology',800);
 INSERT INTO appointment VALUES (1,201,1500,'2025-01-15'),(1,202,1200,'2025-04-23'),(1,203,5000,'2025-04-26'),(2,201,7000,'2024-06-02'),(3,201,1500,'2023-07-05'),(3,201,1200,'2023-07-06'),(3,203,4500,'2023-08-10');
 """,
 "employee_project": """
 CREATE TABLE employee(eid INTEGER PRIMARY KEY,ename TEXT,esal INTEGER,city TEXT);
 CREATE TABLE project(pid INTEGER PRIMARY KEY,pname TEXT,level TEXT);
 CREATE TABLE empproject(eno INTEGER,pno INTEGER,hrs INTEGER,PRIMARY KEY(eno,pno),FOREIGN KEY(eno) REFERENCES employee(eid),FOREIGN KEY(pno) REFERENCES project(pid));
 INSERT INTO employee VALUES (102,'Karuna',38000,'Chennai'),(104,'Madhu',90000,'Nagpur'),(106,'Trilok',67000,'Kolkata'),(110,'Abdul',75000,'Nagpur'),(122,'Gopal',60000,'Delhi'),(130,'Krish',45000,'Trichy'),(131,'Vihar',35000,'Delhi'),(156,'Kunal',29000,'Chennai'),(159,'Juhy',56000,'Nagpur'),(162,'Dimple',80000,'Delhi');
 INSERT INTO project VALUES (10,'WEB','Middle'),(20,'NETWORK','High'),(30,'DATA','Middle'),(40,'ML','Low'),(50,'CLOUD','Middle');
 INSERT INTO empproject VALUES (102,10,3),(102,20,3),(104,30,4),(104,50,6),(106,10,4),(106,30,4),(106,50,6),(110,20,5),(110,40,5),(131,10,4),(131,50,3),(131,30,3),(159,20,3),(159,50,6);
 """,
 "pokemon": """
 CREATE TABLE mypokemon(id INTEGER PRIMARY KEY,species TEXT,type TEXT);
 CREATE TABLE battlestats(bid INTEGER PRIMARY KEY,pid INTEGER,arena_name TEXT,damage_dealt INTEGER,FOREIGN KEY(pid) REFERENCES mypokemon(id));
 INSERT INTO mypokemon VALUES (1,'Pikachu','Electric'),(2,'Charizard','Fire'),(3,'Blastoise','Water'),(4,'Jolteon','Electric'),(5,'Arcanine','Fire');
 INSERT INTO battlestats VALUES (101,1,'Arena1',200),(102,1,'Arena2',250),(103,2,'Arena3',150),(104,2,'Arena3',200),(105,2,'Arena2',150),(106,3,'Arena1',300),(107,3,'Arena1',150),(108,4,'Arena2',200),(109,4,'Arena3',150),(110,5,'Arena3',500);
 """
}

class RunRequest(BaseModel):
    schema_id: str
    sql: str = Field(min_length=1, max_length=12000)

class ReviewRequest(BaseModel):
    model: str = Field(min_length=1, max_length=120)
    question: str = Field(min_length=1, max_length=12000)
    student_answer: str = Field(min_length=1, max_length=12000)
    reference_answer: str = Field(min_length=1, max_length=12000)
    rubric: str = Field(default="", max_length=8000)
    execution_result: str = Field(default="", max_length=8000)

@router.post("/run")
def run_sql(payload: RunRequest):
    if payload.schema_id not in SCHEMAS:
        raise HTTPException(status_code=404, detail="Unknown practice schema.")
    sql = payload.sql.strip()
    if not re.match(r"^(SELECT|WITH)\\b", sql, re.IGNORECASE):
        raise HTTPException(status_code=400, detail="The arena runner currently executes read-only SELECT/WITH queries. DDL, DML and PL/SQL are reviewed by Qwen instead.")
    if ";" in sql.rstrip(";"):
        raise HTTPException(status_code=400, detail="Submit one SQL statement at a time.")
    connection = sqlite3.connect(":memory:")
    connection.row_factory = sqlite3.Row
    try:
        connection.executescript(SCHEMAS[payload.schema_id])
        connection.execute("PRAGMA query_only = ON")
        cursor = connection.execute(sql)
        rows = [dict(row) for row in cursor.fetchmany(100)]
        return {"columns": [column[0] for column in (cursor.description or [])], "rows": rows, "row_count": len(rows), "truncated": len(rows) == 100}
    except sqlite3.Error as exc:
        raise HTTPException(status_code=400, detail=f"SQL error: {exc}") from exc
    finally:
        connection.close()

@router.post("/review")
async def review_submission(payload: ReviewRequest):
    prompt = f"""Review this university DBMS practical answer. Grade strictly but fairly.
Return ONLY valid JSON with keys: score (number), max_score (number), verdict (string), strengths (array of strings), corrections (array of strings), corrected_answer (string), concept_tags (array of strings).
Award up to 10 marks. Evaluate correctness, query logic, syntax, edge cases and whether output matches the requirement. Do not award full marks for hardcoded output. If SQL dialect differs, distinguish dialect-specific syntax from logic errors. For PL/SQL, assess block structure, parameters, SELECT INTO/cursors, aggregation and output. Never claim code was executed unless execution_result contains actual rows.
Question: {payload.question}
Student answer:
{payload.student_answer}
Reference solution:
{payload.reference_answer}
Rubric:
{payload.rubric or 'Correct logic and output 10; minor issue 7.5; syntax or logic error 5; hardcoded/completely incorrect 0.'}
Actual SQL execution result (if any):
{payload.execution_result or 'Not executed'}"""
    try:
        raw = await OllamaChatClient(settings.ollama_base_url, timeout=180).chat(
            payload.model,
            "You are a precise DBMS lab examiner and SQL/PLSQL instructor. Return valid JSON only.",
            prompt,
            options={"temperature": 0.1, "num_predict": 900},
        )
    except OllamaUnavailableError as exc:
        raise HTTPException(status_code=503, detail=exc.message) from exc
    cleaned = raw.strip().removeprefix("```json").removesuffix("```").strip()
    try:
        result = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=502, detail="Qwen returned an invalid review. Please retry.") from exc
    score = max(0, min(10, float(result.get("score", 0))))
    result["score"] = score
    result["max_score"] = 10
    return result
