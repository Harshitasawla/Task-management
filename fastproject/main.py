from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from db import get_all_tasks as db_get_all_tasks, create_task, update_task, delete_task

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Sabhi origins allow kardiye hain taaki CORS error na aaye
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class UserTask(BaseModel):
    taskname: str
    taskbody: str

@app.get("/tasks")
def get_all_tasks():
    return db_get_all_tasks()

@app.post("/tasks")
def post_task(userTask: UserTask):
    if userTask.taskname.strip() != "" and userTask.taskbody.strip() != "":
        res = create_task(userTask.taskname, userTask.taskbody)
        if res:
            return res
        raise HTTPException(status_code=500, detail="Database insert error")
    raise HTTPException(status_code=400, detail="Invalid task input")

@app.put("/tasks/{taskid}")
def updateTask(taskid: int, userTask: UserTask):
    if userTask.taskname.strip() != "" and userTask.taskbody.strip() != "":
        return update_task(taskid, userTask.taskname, userTask.taskbody)
    raise HTTPException(status_code=400, detail="Invalid task input")

@app.delete("/tasks/{taskid}")
def deleteTask(taskid: int):
    return delete_task(taskid)