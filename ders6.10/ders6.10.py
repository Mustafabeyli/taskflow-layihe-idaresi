from tkinter import *
from tkinter import messagebox

filename = "data.txt"

def daxil_et():
    ad = entry_ad.get()
    soyad = entry_soyad.get()
    ataadi = entry_ataadi.get()
    sinif = entry_sinif.get()
    cins = cins_var.get()
    tel = entry_tel.get()

    if ad == "":
        messagebox.showwarning("Xəta", "Ad daxil edilməyib!")
        return

    melumat = f"{ad},{soyad},{ataadi},{sinif},{cins},{tel}\n"

    with open(filename, "a", encoding="utf-8") as file:
        file.write(melumat)

    entry_ad.delete(0, END)
    entry_soyad.delete(0, END)
    entry_ataadi.delete(0, END)
    entry_sinif.delete(0, END)
    entry_tel.delete(0, END)
    cins_var.set("K")

    messagebox.showinfo("Uğur", "Məlumat daxil edildi!")


def axtar():
    axtarilan_ad = entry_axtar.get()
    with open(filename, "r", encoding="utf-8") as file:
        for line in file:
            melumat = line.strip().split(",")
            if melumat[0].lower() == axtarilan_ad.lower():
                message = f"Ad: {melumat[0]}\nSoyad: {melumat[1]}\nAta adı: {melumat[2]}\nSinif: {melumat[3]}\nCinsi: {melumat[4]}\nTelefon: {melumat[5]}"
                messagebox.showinfo("Məlumat Tapıldı", message)
                return
    messagebox.showerror("Tapılmadı", "Bu adda məlumat tapılmadı.")


root = Tk()
root.title("Məlumat Forması")

frame = Frame(root, padx=20, pady=20, bg="lightgray")
frame.pack()

Label(frame, text="Adi", bg="lightgray").grid(row=0, column=0, sticky=W, pady=2)
Label(frame, text="Soyadi", bg="lightgray").grid(row=1, column=0, sticky=W, pady=2)
Label(frame, text="Ata adi", bg="lightgray").grid(row=2, column=0, sticky=W, pady=2)
Label(frame, text="Sinfi", bg="lightgray").grid(row=3, column=0, sticky=W, pady=2)
Label(frame, text="Cinsi", bg="lightgray").grid(row=4, column=0, sticky=W, pady=2)
Label(frame, text="Telefon No", bg="lightgray").grid(row=5, column=0, sticky=W, pady=2)

entry_ad = Entry(frame)
entry_soyad = Entry(frame)
entry_ataadi = Entry(frame)
entry_sinif = Entry(frame)
entry_tel = Entry(frame)

entry_ad.grid(row=0, column=1, pady=2)
entry_soyad.grid(row=1, column=1, pady=2)
entry_ataadi.grid(row=2, column=1, pady=2)
entry_sinif.grid(row=3, column=1, pady=2)
entry_tel.grid(row=5, column=1, pady=2)

cins_var = StringVar(value="K")
Radiobutton(frame, text="K", variable=cins_var, value="K", bg="lightgray").grid(row=4, column=1, sticky=W)
Radiobutton(frame, text="Q", variable=cins_var, value="Q", bg="lightgray").grid(row=4, column=1)

# Placeholder şəkil hissəsi
Label(frame, text="Şəkil", relief=SOLID, width=20, height=10).grid(row=0, column=2, rowspan=6, padx=20)

entry_axtar = Entry(frame)
entry_axtar.grid(row=6, column=0, pady=10)

Button(frame, text="Axtar", command=axtar, width=15).grid(row=6, column=1)
Button(frame, text="Daxil Et", command=daxil_et, width=15).grid(row=6, column=2)

root.mainloop()
