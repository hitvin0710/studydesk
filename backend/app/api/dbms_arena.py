"""Isolated SQL execution and Qwen review for the DBMS coding arena."""
import json
import re
import sqlite3
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db import get_db
from app.models.learning_extras import DBMSAttempt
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

 "harvard_shop": """
 CREATE TABLE Customer(cid INTEGER PRIMARY KEY,cname TEXT,age INTEGER);
 CREATE TABLE Product(pid INTEGER PRIMARY KEY,name TEXT,price REAL,manufacturer TEXT);
 CREATE TABLE Buys(cid INTEGER,pid INTEGER,month INTEGER,day INTEGER,year INTEGER);
 CREATE TABLE Alums(name TEXT,age INTEGER,state TEXT);
 INSERT INTO Customer VALUES (1,'Asha',24),(2,'Ben',31),(3,'Cara',27),(4,'Dev',22);
 INSERT INTO Product VALUES (10,'Keyboard',50,'Acme'),(11,'Mouse',25,'Northstar'),(12,'Monitor',200,'Acme'),(13,'Desk',300,'FurniCo');
 INSERT INTO Buys VALUES (1,10,1,5,2010),(1,11,3,8,2010),(2,12,4,12,2011),(3,11,6,9,2010),(3,13,7,10,2010);
 INSERT INTO Alums VALUES ('Asha',24,'CA'),('Ben',31,'NY'),('Cara',22,'CA'),('Dina',22,'CA'),('Evan',27,'CA');
 """,
 "mit_grants": """
 CREATE TABLE orgs(id INTEGER PRIMARY KEY,name TEXT);
 CREATE TABLE researchers(id INTEGER PRIMARY KEY,name TEXT,org INTEGER);
 CREATE TABLE grants(id INTEGER PRIMARY KEY,title TEXT,amount REAL,org INTEGER,pi INTEGER,started TEXT);
 CREATE TABLE grant_researchers(researcherid INTEGER,grantid INTEGER);
 CREATE TABLE programs(id INTEGER PRIMARY KEY,name TEXT,directorate TEXT);
 CREATE TABLE grant_programs(grantid INTEGER,programid INTEGER);
 INSERT INTO orgs VALUES (1,'MIT'),(2,'Harvard'),(3,'Stanford');
 INSERT INTO researchers VALUES (1,'Michael Stonebraker',1),(2,'Ada Lovelace',1),(3,'Grace Hopper',2),(4,'Alan Turing',1);
 INSERT INTO grants VALUES (1,'Database Engines',2500000,1,1,'2009-01-01'),(2,'Query Systems',1800000,1,2,'2010-02-01'),(3,'Data Integration',1200000,1,1,'2011-03-01'),(4,'Secure Data',900000,2,3,'2012-01-01'),(5,'Distributed Storage',2100000,1,4,'2013-01-01');
 INSERT INTO grant_researchers VALUES (1,1),(2,1),(2,2),(1,3),(4,5),(3,4);
 INSERT INTO programs VALUES (1,'Program A','CSE'),(2,'Program B','ENG'),(3,'Program C','BIO'),(4,'Program D','MATH'),(5,'Program E','PHYS'),(6,'Program F','CHEM');
 INSERT INTO grant_programs VALUES (1,1),(1,2),(2,2),(2,3),(3,1),(3,4),(4,5),(5,6);
 """,
 "iit_company": """
 CREATE TABLE Employees(eid INTEGER PRIMARY KEY,ename TEXT,address TEXT,supereid INTEGER);
 CREATE TABLE Departments(did INTEGER PRIMARY KEY,dname TEXT);
 CREATE TABLE Projects(pid INTEGER PRIMARY KEY,pname TEXT,did INTEGER);
 CREATE TABLE Works_on(eid INTEGER,pid INTEGER,hours INTEGER);
 INSERT INTO Employees VALUES (1,'Anil','Pune',NULL),(2,'Bina','Delhi',1),(3,'Charu','Kolkata',1),(4,'Dev','Mumbai',2);
 INSERT INTO Departments VALUES (10,'Toys'),(20,'Research'),(30,'Sales');
 INSERT INTO Projects VALUES (100,'Toy Design',10),(101,'Toy Testing',10),(200,'AI Lab',20),(300,'Sales Portal',30);
 INSERT INTO Works_on VALUES (2,100,12),(3,100,8),(2,200,10),(3,200,5),(4,300,20),(2,300,3),(4,101,6);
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
    if not re.match(r"^(SELECT|WITH)\b", sql, re.IGNORECASE):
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


class AttemptCreate(BaseModel):
    activity_type: str = Field(pattern="^(lab|exam|coding)$")
    topic: str = Field(min_length=1, max_length=160)
    title: str = Field(min_length=1, max_length=240)
    score: float = Field(ge=0)
    max_score: float = Field(gt=0)
    details: dict = Field(default_factory=dict)


@router.post("/attempts")
def save_attempt(payload: AttemptCreate, db: Session = Depends(get_db)):
    if payload.score > payload.max_score:
        raise HTTPException(status_code=422, detail="Score cannot exceed maximum marks.")
    attempt = DBMSAttempt(
        activity_type=payload.activity_type,
        topic=payload.topic.strip(),
        title=payload.title.strip(),
        score=payload.score,
        max_score=payload.max_score,
        details=payload.details,
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)
    return {
        "id": attempt.id, "activity_type": attempt.activity_type, "topic": attempt.topic,
        "title": attempt.title, "score": attempt.score, "max_score": attempt.max_score,
        "details": attempt.details, "created_at": attempt.created_at.isoformat(),
    }


@router.get("/attempts")
def list_attempts(limit: int = 100, db: Session = Depends(get_db)):
    rows = db.query(DBMSAttempt).order_by(DBMSAttempt.created_at.desc()).limit(min(max(limit, 1), 250)).all()
    return [{
        "id": row.id, "activity_type": row.activity_type, "topic": row.topic,
        "title": row.title, "score": row.score, "max_score": row.max_score,
        "details": row.details, "created_at": row.created_at.isoformat(),
    } for row in rows]


@router.get("/analytics")
def dbms_analytics(db: Session = Depends(get_db)):
    rows = db.query(DBMSAttempt).order_by(DBMSAttempt.created_at.desc()).limit(250).all()
    grouped = {}
    for row in rows:
        item = grouped.setdefault(row.topic, {"topic": row.topic, "attempts": 0, "score": 0.0, "maximum": 0.0, "last_activity": row.created_at.isoformat()})
        item["attempts"] += 1
        item["score"] += row.score
        item["maximum"] += row.max_score
    topics = []
    for item in grouped.values():
        accuracy = round(100 * item["score"] / item["maximum"], 1) if item["maximum"] else 0
        topics.append({**item, "accuracy_percent": accuracy, "status": "strong" if accuracy >= 80 else "developing" if accuracy >= 60 else "needs_revision"})
    topics.sort(key=lambda item: (item["accuracy_percent"], -item["attempts"]))
    total_score = sum(row.score for row in rows)
    total_max = sum(row.max_score for row in rows)
    return {
        "total_attempts": len(rows),
        "overall_accuracy": round(100 * total_score / total_max, 1) if total_max else 0,
        "topics": topics,
        "recent_attempts": [{
            "id": row.id, "activity_type": row.activity_type, "topic": row.topic,
            "title": row.title, "score": row.score, "max_score": row.max_score,
            "created_at": row.created_at.isoformat(),
        } for row in rows[:12]],
        "recommendations": [f"Revise {item['topic']} and complete another practice set." for item in topics if item["accuracy_percent"] < 70][:5],
    }
