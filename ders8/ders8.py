from tkinter import*
from tkinter import messagebox
from pathlib import Path    

root_dir = Path(__file__).parent
filename = root_dir / "luget1.txt"

window = Tk()
window.title("Lügat App")
window.geometry("800x300")

luget = {}

frame=Frame(window)
frame.pack(pady=20) 

lbl1 =Label(frame, text="English")
lbl1.grid(row=0, column=0, padx=10)
lbl2 =Label(frame, text="Azerbaijan")
lbl2.grid(row=0, column=1, padx=10)     

txtEng = Entry(frame, width=30, font=("Arial", 14))
txtEng.grid(row=1, column=0, padx=10)
txtAze = Entry(frame, width=30, font=("Arial", 14))
txtAze.grid(row=1, column=1, padx=10)       

def add():
    file= open(filename, "a", encoding="utf-8") 
    eng= txtEng.get()
    aze= txtAze.get()
    file.write(f"{eng}={aze}\n")
    txtEng.delete(0, END)
    txtAze.delete(0, END)   
    file.close()

btn1 = Button(frame, text="Add", command=add)
btn1.grid(row=1, column=2, padx=10)

window.mainloop()   