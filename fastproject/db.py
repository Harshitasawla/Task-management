import mysql.connector
from datetime import datetime
from pydantic import BaseModel

class Task(BaseModel):
    taskname: str = ""
    taskbody: str = ""
    date: datetime = datetime.now()

# DB Connection
mydb = mysql.connector.connect(
    host="localhost",
    user="root",
    password="khushi",
    database="fastapidb"
)

def create_task(taskname: str, taskbody: str):
    cursor = mydb.cursor()
    date_now = datetime.now()
    query = "INSERT INTO Tasks (taskname, taskbody, date_added) VALUES (%s, %s, %s)"
    
    try:
        cursor.execute(query, (taskname, taskbody, date_now))
        mydb.commit()
        task_id = cursor.lastrowid  # Auto-incremented ID get karna
        cursor.close()
        return {
            "id": task_id,
            "taskname": taskname,
            "taskbody": taskbody,
            "date_added": str(date_now)
        }
    except Exception as e:
        print("ERROR:", e)
        cursor.close()
        return None

def get_all_tasks():
    cursor = mydb.cursor()
    query = "SELECT id, taskname, taskbody, date_added FROM Tasks"
    cursor.execute(query)
    data = cursor.fetchall()
    
    tasks = []
    for d in data:
        tasks.append({
            "id": d[0],
            "taskname": d[1],
            "taskbody": d[2],
            "date_added": str(d[3])
        })
    cursor.close()
    return tasks

def get_task_by_id(id: int):
    cursor = mydb.cursor()
    query = "SELECT id, taskname, taskbody, date_added FROM Tasks WHERE id = %s"
    cursor.execute(query, (id,))
    data = cursor.fetchall()
    cursor.close()
    
    if len(data) == 0:
        return {"error": "No Such task"}
    
    return {
        "id": data[0][0],
        "taskname": data[0][1],
        "taskbody": data[0][2],
        "date_added": str(data[0][3])
    }

def update_task(id: int, taskname: str, taskbody: str):
    cursor = mydb.cursor()
    query = "UPDATE Tasks SET taskname = %s, taskbody = %s WHERE id = %s"
    cursor.execute(query, (taskname, taskbody, id))
    mydb.commit()
    
    if cursor.rowcount == 0:
        cursor.close()
        return {"error": "No such task"}
    
    cursor.close()
    return {
        "id": id,
        "taskname": taskname,
        "taskbody": taskbody
    }

def delete_task(id: int):
    cursor = mydb.cursor()
    query = "DELETE FROM Tasks WHERE id = %s"
    cursor.execute(query, (id,))
    mydb.commit()
    
    if cursor.rowcount == 0:
        cursor.close()
        return {"error": "No such task"}
    
    cursor.close()
    return {
        "message": "Task deleted successfully",
        "id": id
    }