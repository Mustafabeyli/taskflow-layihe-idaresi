import customtkinter as ctk
from tkinter import filedialog, messagebox
from PIL import Image

# App configuration
ctk.set_appearance_mode("light")
ctk.set_default_color_theme("blue")

app = ctk.CTk()
app.title("Tələbə Məlumatı")
app.geometry("700x400")

filename = "data.txt"  # Fayl adı

# Global gender variable
gender_var = ctk.StringVar(value="K")

# Left Panel Frame
form_frame = ctk.CTkFrame(app, width=400, height=350)
form_frame.pack(padx=20, pady=20, side="left", fill="both", expand=False)

# Right Panel Frame (Image)
image_frame = ctk.CTkFrame(app, width=200, height=250)
image_frame.place(x=470, y=40)

image_label = ctk.CTkLabel(image_frame, text="Şəkil", font=("Arial", 20))
image_label.place(relx=0.5, rely=0.5, anchor="center")

# Form fields
labels = ["Adi", "Soyadı", "Ata adı", "Sinfi", "Cinsi", "Telefon No"]
entries = {}

for i, label in enumerate(labels):
    ctk.CTkLabel(form_frame, text=label + ":").grid(row=i, column=0, padx=10, pady=5, sticky="w")
    if label == "Cinsi":
        ctk.CTkRadioButton(form_frame, text="K", variable=gender_var, value="K").grid(row=i, column=1, sticky="w", padx=(5, 0))
        ctk.CTkRadioButton(form_frame, text="Q", variable=gender_var, value="Q").grid(row=i, column=1, padx=(40, 0), sticky="w")
    else:
        entry = ctk.CTkEntry(form_frame, width=200)
        entry.grid(row=i, column=1, padx=10, pady=5)
        entries[label] = entry

# Search and Submit Functions
def daxil_et():
    data = {label: entry.get() for label, entry in entries.items()}
    data["Cinsi"] = gender_var.get()

    if data["Adi"] == "":
        messagebox.showwarning("Xəta", "Ad boş ola bilməz!")
        return

    info_line = f'{data["Adi"]},{data["Soyadı"]},{data["Ata adı"]},{data["Sinfi"]},{data["Cinsi"]},{data["Telefon No"]}\n'

    with open(filename, "a", encoding="utf-8") as file:
        file.write(info_line)

    messagebox.showinfo("Uğur", "Məlumat daxil edildi!")

    for entry in entries.values():
        entry.delete(0, 'end')
    gender_var.set("K")

def axtar():
    axtarilan_ad = entries["Adi"].get().strip()
    if not axtarilan_ad:
        messagebox.showwarning("Xəta", "Axtarılacaq ad daxil edilməyib!")
        return

    with open(filename, "r", encoding="utf-8") as file:
        for line in file:
            melumat = line.strip().split(",")
            if melumat[0].lower() == axtarilan_ad.lower():
                result = f"Ad: {melumat[0]}\nSoyad: {melumat[1]}\nAta adı: {melumat[2]}\nSinif: {melumat[3]}\nCinsi: {melumat[4]}\nTelefon: {melumat[5]}"
                messagebox.showinfo("Nəticə", result)
                return

    messagebox.showerror("Tapılmadı", "Bu adda məlumat tapılmadı.")

# Image Upload Function
def add_image():
    file_path = filedialog.askopenfilename(filetypes=[("Image files", "*.jpg *.jpeg *.png")])
    if file_path:
        img = Image.open(file_path)
        img = img.resize((150, 150))
        photo = ctk.CTkImage(light_image=img, dark_image=img, size=(150, 150))
        image_label.configure(image=photo, text="")
        image_label.image = photo

# Buttons
search_button = ctk.CTkButton(app, text="Axtar", command=axtar, width=100)
search_button.place(x=250, y=340)

submit_button = ctk.CTkButton(app, text="Yadda saxla", command=daxil_et, width=100)
submit_button.place(x=370, y=340)

image_button = ctk.CTkButton(app, text="Şəkil Yüklə", command=add_image, width=100)
image_button.place(relx=0.8, rely=0.85, anchor="center")




app.mainloop()
