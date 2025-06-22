import tkinter as tk
from tkinter import simpledialog, messagebox

people = []

def show_people():
    if not people:
        messagebox.showinfo("Məlumat", "Heç bir şəxs əlavə edilməyib.")
        return
    win = tk.Toplevel()
    win.title("Əlavə olunan şəxslər")
    text = tk.Text(win, width=80, height=25)
    text.pack()
    for idx, p in enumerate(people, 1):
        info = (
            f"{idx}. {p['ad']} {p['soyad']} | Ata adı: {p['ataadi']} | "
            f"Valideyn nömrəsi: {p['valideyn_nomresi']} | Cinsi: {p['cins']} | "
            f"Şəkil: {p['sekil']}\n"
        )
        text.insert(tk.END, info)
    text.config(state=tk.DISABLED)

def add_person():
    ad = simpledialog.askstring("Ad", "Ad:")
    if ad is None: return
    soyad = simpledialog.askstring("Soyad", "Soyad:")
    if soyad is None: return
    ataadi = simpledialog.askstring("Ata adı", "Ata adı:")
    if ataadi is None: return
    valideyn_nomresi = simpledialog.askstring("Valideyn nömrəsi", "Valideyn nömrəsi:")
    if valideyn_nomresi is None: return
    cins = simpledialog.askstring("Cinsi", "Cinsi (Kişi/Qadın):")
    if cins is None: return
    sekil = simpledialog.askstring("Şəklin adı/yolu", "Şəklin adı və ya yolu:")
    if sekil is None: return
    person = {
        "ad": ad,
        "soyad": soyad,
        "ataadi": ataadi,
        "valideyn_nomresi": valideyn_nomresi,
        "cins": cins,
        "sekil": sekil
    }
    people.append(person)
    messagebox.showinfo("Əlavə olundu", "Şəxs uğurla əlavə olundu!")

root = tk.Tk()
root.title("Şəxsiyyat Siyahısı")
root.geometry("400x200")

add_btn = tk.Button(root, text="Şəxs əlavə et", command=add_person, width=20, height=2)
add_btn.pack(pady=15)

show_btn = tk.Button(root, text="Siyahını göstər", command=show_people, width=20, height=2)
show_btn.pack(pady=15)

root.mainloop()