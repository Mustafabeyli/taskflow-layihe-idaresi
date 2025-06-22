from tkinter import *
from tkinter import messagebox
from pathlib import Path    

root_dir = Path(__file__).parent
filename = root_dir / "luget9.txt"

window = Tk()
window.title("Lügat App")
window.geometry("800x300")

luget = {}

def getLuget():
    list.delete('1.0', END)
    file = open(filename, "r", encoding="utf-8")
    for line in file:
        list.insert(END, line)
    file.close()

def add():
    file= open(filename, "a", encoding="utf-8")
    
    eng= txtEng.get()
    az= txtAze.get()
    file.write('\n') 
    file.write(f"{eng},{az}\n")
    messagebox.showinfo("Success")
    txtEng.delete(0, END)
    txtAze.delete(0, END)
    file.close()
    getLuget() 

def search():
    eng= txtSearch.get()
    file= open(filename, "r", encoding="utf-8")
    for line in file:
        line = line.split(',')
        if line[0] == eng:
            az= line[1]
            messagebox.showinfo(eng, az.strip())
            file.close()
            txtSearch.delete(0, END)
        
  

frame = Frame(window,padx=10, pady=10)
frame.pack(pady=20)

lbl1 = Label(frame, text="English", font=("Arial", 14))
lbl1.grid(row=0, column=0, padx=10)
lbl2 = Label(frame, text="Azerbaijan", font=("Arial", 14))
lbl2.grid(row=0, column=1, padx=10) 

txtEng = Entry(frame, width=30, font=("Arial", 14))
txtEng.grid(row=1, column=0, padx=10) 
txtAze = Entry(frame, width=30, font=("Arial", 14))
txtAze.grid(row=1, column=1, padx=10)

btn1 = Button(frame, text="Add", command=lambda: add())
btn1.grid(row=1, column=2, padx=10)

txtSearch = Entry(frame, width=30, font=("Arial", 14))
txtSearch.grid(row=2, column=1, padx=10)

btn2 = Button(frame, text="Search", command=lambda: search())
btn2.grid(row=2, column=2, padx=10)

list= Text(frame, width=50, height=10, font=("Arial", 14))
list.grid(row=3, column=0, columnspan=3, padx=10, pady=10)
getLuget() 


window.mainloop() 