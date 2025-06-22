from tkinter import*
from tkinter import messagebox

filaname= "data11.txt"

def daxil_et():
    ad= ent_ad.get()
    soyad= ent_soyad.get()
    ataadi= ent_ataadi.get()
    sinif= ent_sinif.get()
    cins= cins_var.get()
    tel= ent_tel.get()

    if ad=='':
        messagebox.showwarning("Xəta", "Ad daxil edilməyib!")
        return
    melumat= f"{ad},{soyad},{ataadi},{sinif},{cins},{tel}\n"

    with open(filaname, "a", encoding="utf-8") as file:
        file.write(melumat)

    ent_ad.delete(0, END)
    ent_soyad.delete(0, END)
    ent_ataadi.delete(0, END)
    ent_sinif.delete(0, END)
    ent_tel.delete(0, END)
    cins_var.set("K")
    messagebox.showinfo("Uğur", "Məlumat daxil edildi!")

def axtar():
    axtarilan_ad= ent_axtar.get()
    with open(filaname, "r", encoding="utf-8") as file:
        for line in file:
            melumat= line.strip().split(",")
            if melumat[0].lower()== axtarilan_ad.lower():
                message= f"Ad: {melumat[0]}\nSoyad: {melumat[1]}\nAta adı: {melumat[2]}\nSinif: {melumat[3]}\nCinsi: {melumat[4]}\nTelefon: {melumat[5]}"
                messagebox.showinfo("Məlumat Tapıldı", message)
                return
    messagebox.showerror("Tapılmadı", "Bu adda məlumat tapılmadı.")





root=Tk()
root.title("Məlumat Forması")
frame=Frame(root, padx=20, pady=20, bg="black")
frame.pack()

Label(frame, text="Ad", bg="black").grid(row=0, column=0, sticky=W, pady=2)
Label(frame, text="Soyad", bg="black").grid(row=1, column=0, sticky=W, pady=2)
Label(frame, text="Ata adı", bg="black").grid(row=2, column=0, sticky=W, pady=2)
Label(frame, text="Sinif", bg="black").grid(row=3, column=0, sticky=W, pady=2)
Label(frame, text="Cins", bg="black").grid(row=4, column=0, sticky=W, pady=2)
Label(frame, text="Telefon No", bg="black").grid(row=5, column=0, sticky=W, pady=2) 

ent_ad=Entry(frame)
ent_soyad=Entry(frame)
ent_ataadi=Entry(frame)
ent_sinif=Entry(frame)
ent_tel=Entry(frame)

ent_ad.grid(row=0, column=1, padx=10, pady=2)
ent_soyad.grid(row=1, column=1, padx=10, pady=2)
ent_ataadi.grid(row=2, column=1, padx=10, pady=2)
ent_sinif.grid(row=3, column=1, padx=10, pady=2)
ent_tel.grid(row=5, column=1, padx=10, pady=2)

cins_var = StringVar(value="K")
Radiobutton(frame, text="K", variable=cins_var, value="K", bg="black").grid(row=4, column=1, sticky=W)
Radiobutton(frame, text="Q", variable=cins_var, value="Q", bg="black").grid(row=4, column=1)    

Label(frame, text='Sekil',relief=SOLID,width=20,height=10).grid(row=0, column=2, rowspan=6, padx=20)    

ent_axtar = Entry(frame)
ent_axtar.grid(row=6, column=0, pady=10)    
Button(frame,text='Axtar',command=axtar,width=15).grid(row=6, column=1)
Button(frame,text='Daxil et',command=daxil_et,width=15).grid(row=6, column=2)



root.mainloop() 