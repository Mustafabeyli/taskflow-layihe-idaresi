from tkinter import *
from tkinter import messagebox
from pathlib import Path

root_dir = Path(__file__).parent
filename = root_dir / "luget.txt"

window = Tk()
window.title("Lügat Uygulaması")
window.geometry("800x600")

luget = {}  

def getLuget():
    list.delete('1.0', END)
    file= open(filename, "r", encoding="utf-8")
    for line in file:
     list.insert(END, line)
    file.close()

def add(): 
    file= open(filename, "a", encoding="utf-8")
    eng = txtEng.get()
    az = txtAze.get()
    file.write(f"{eng},{az}\n") 
    messagebox.showinfo("Success", "Lügat kaydedildi.")
    list.insert(END, f"{eng},{az}\n")
    txtEng.delete(0, END)
    txtAze.delete(0, END)
    file.close()
    txtEng.delete(0, END)
    txtAze.delete(0, END)
    getLuget()


def   search():
    eng= txtSearchEng.get()
    file= open(filename, "r", encoding="utf-8")
    for line in file:
        line = line.split(',')
        if line[0] == eng:
            az= line[1] # Remove any trailing newline or spaces
            messagebox.showinfo(eng, az)
            file.close()
            txtSearchEng.delete(0, END)
            

frame=Frame(window,padx=10, pady=10)
frame.pack()
    
    
lbl1= Label(frame, text="English", font=("Arial", 20))
lbl1.grid(row=0, column=0)     
lbl2 = Label(frame, text="Azerbaijan", font=("Arial", 20))
lbl2.grid(row=1, column=0,) 

txtEng= Entry(frame, font=("Arial", 20))
txtEng.grid(row=0, column=1, padx=10, pady=10)
txtAze = Entry(frame, font=("Arial", 20))
txtAze.grid(row=1, column=1, padx=10, pady=10)

btnE= Button(frame, text="Enter", font=("Arial", 20), command=lambda: add())
btnE.grid(row=0, column=3, padx=10, pady=10)

list = Text(frame, font=("Arial", 20), width=40, height=10)
list.grid(row=2, column=0, columnspan=3, padx=10, pady=10)  
 

lbl3 = Label(frame, text="Lügat", font=("Arial", 20))
lbl3.grid(row=2, column=3, padx=10, pady=10)    

txtSearchEng = Entry(frame, font=("Arial", 20))
txtSearchEng.grid(row=4, column=0,)    

btn2 = Button(frame, text="Search", font=("Arial", 20), command=search)
btn2.grid(row=4, column=5, padx=10, pady=10)


window.mainloop()