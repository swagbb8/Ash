import argparse, sqlite3, re, json, hashlib
from pathlib import Path

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--import-file",required=True)
    p.add_argument("--db",default="queue.sqlite")
    p.add_argument("--limit",type=int,default=10000)
    a=p.parse_args()
    rows=[]
    for prompt in re.split(r"\n\s*\n",Path(a.import_file).read_text().strip()):
        m=re.match(r"SMASH NML/Nova task (\d+):",prompt)
        if not m: raise ValueError("Invalid prompt")
        rows.append((int(m[1]),prompt))
    if len(set(i for i,_ in rows))!=len(rows): raise ValueError("Duplicate IDs")
    db=sqlite3.connect(a.db)
    db.execute("CREATE TABLE IF NOT EXISTS jobs(id INTEGER PRIMARY KEY,prompt TEXT,result TEXT)")
    with db:
        for i,prompt in rows:
            old=db.execute("SELECT prompt FROM jobs WHERE id=?",(i,)).fetchone()
            if old and old[0]!=prompt: raise ValueError("Conflicting ID")
            db.execute("INSERT OR IGNORE INTO jobs(id,prompt) VALUES (?,?)",(i,prompt))
        for i,prompt in db.execute("SELECT id,prompt FROM jobs WHERE result IS NULL ORDER BY id LIMIT ?",(max(0,a.limit),)).fetchall():
            db.execute("UPDATE jobs SET result=? WHERE id=?",(json.dumps({"mode":"dry-run","sha256":hashlib.sha256(prompt.encode()).hexdigest()}),i))
    print(db.execute("SELECT count(*),count(result) FROM jobs").fetchone())
if __name__=="__main__": main()
