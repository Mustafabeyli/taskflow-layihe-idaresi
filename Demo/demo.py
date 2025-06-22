import tkinter as tk
from tkinter import filedialog, messagebox, ttk
from PIL import Image, ImageTk
import csv
import os

class InfoForm(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("Məlumat Toplama Pəncərəsi")
        self.geometry("400x400")

        self.fields = {}
        labels = ["Ad", "Soyad", "Ata adı", "Sinif", "Nömrə"]

        for i, label in enumerate(labels):
            tk.Label(self, text=label + ":").grid(row=i, column=0, sticky="e", padx=5, pady=5)
            entry = tk.Entry(self)
            entry.grid(row=i, column=1, padx=5, pady=5)
            self.fields[label] = entry

        tk.Label(self, text="Cins:").grid(row=5, column=0, sticky="e", padx=5, pady=5)
        self.gender_var = tk.StringVar()
        self.gender_combo = ttk.Combobox(self, textvariable=self.gender_var, state="readonly")
        self.gender_combo['values'] = ("Kişi", "Qadın")
        self.gender_combo.current(0)
        self.gender_combo.grid(row=5, column=1, padx=5, pady=5)

        self.sekil_yolu = tk.StringVar()
        self.sekil_label = tk.Label(self, text="Şəkil seçilməyib", wraplength=250)
        self.sekil_label.grid(row=6, column=1, padx=5, pady=5)

        sekil_button = tk.Button(self, text="Şəkil əlavə et", command=self.sekil_sec)
        sekil_button.grid(row=6, column=0, padx=5, pady=5)

        submit_button = tk.Button(self, text="Təqdim et", command=self.melumat_goster)
        submit_button.grid(row=7, column=0, columnspan=2, pady=5)

        export_button = tk.Button(self, text="CSV-yə Yaz", command=self.csv_yaz)
        export_button.grid(row=8, column=0, columnspan=2, pady=5)

        import_button = tk.Button(self, text="CSV-dən Oxu", command=self.csv_oxu)
        import_button.grid(row=9, column=0, columnspan=2, pady=10)

        self.melumatlar = []
        self.output_window = None

    def sekil_sec(self):
        filename = filedialog.askopenfilename(title="Şəkil seç", filetypes=[("Şəkillər", "*.png *.jpg *.jpeg *.xpm")])
        if filename:
            self.sekil_yolu.set(filename)
            self.sekil_label.config(text=filename)

    def melumat_goster(self):
        info = {}
        for label, entry in self.fields.items():
            info[label] = entry.get()
        info["Cins"] = self.gender_var.get()
        info["Şəkil"] = self.sekil_yolu.get() or "Şəkil seçilməyib"

        self.melumatlar.append(info)
        self.clear_form()
        self.goster_pencere()

    def clear_form(self):
        for entry in self.fields.values():
            entry.delete(0, tk.END)
        self.gender_combo.current(0)
        self.sekil_yolu.set("")
        self.sekil_label.config(text="Şəkil seçilməyib")

    def goster_pencere(self):
        if self.output_window and self.output_window.winfo_exists():
            self.output_window.destroy()

        self.output_window = tk.Toplevel(self)
        self.output_window.title("Toplanan Məlumatlar")
        self.output_window.geometry("500x500")

        canvas = tk.Canvas(self.output_window)
        scrollbar = tk.Scrollbar(self.output_window, orient="vertical", command=canvas.yview)
        scrollable_frame = tk.Frame(canvas)

        scrollable_frame.bind(
            "<Configure>", lambda e: canvas.configure(scrollregion=canvas.bbox("all"))
        )

        canvas.create_window((0, 0), window=scrollable_frame, anchor="nw")
        canvas.configure(yscrollcommand=scrollbar.set)

        canvas.pack(side="left", fill="both", expand=True)
        scrollbar.pack(side="right", fill="y")

        for i, info in enumerate(self.melumatlar):
            frame = tk.LabelFrame(scrollable_frame, text=f"Şəxs {i+1}", padx=5, pady=5)
            frame.pack(fill="x", padx=10, pady=5)
            for key, val in info.items():
                if key == "Şəkil" and os.path.exists(val):
                    try:
                        img = Image.open(val)
                        img.thumbnail((100, 100))
                        img_tk = ImageTk.PhotoImage(img)
                        img_label = tk.Label(frame, image=img_tk)
                        img_label.image = img_tk
                        img_label.pack()
                    except Exception:
                        tk.Label(frame, text="Şəkil yüklənmədi").pack()
                else:
                    tk.Label(frame, text=f"{key}: {val}").pack(anchor="w")

    def csv_yaz(self):
        if not self.melumatlar:
            messagebox.showwarning("Xəta", "Yadda saxlanacaq məlumat yoxdur.")
            return

        filepath = "melumatlar.csv"

        with open(filepath, mode='w', newline='', encoding='utf-8') as f:
            writer = csv.DictWriter(f, fieldnames=list(self.melumatlar[0].keys()))
            writer.writeheader()
            writer.writerows(self.melumatlar)

        messagebox.showinfo("Uğurlu", f"Məlumatlar CSV faylına yazıldı: {filepath}")

    def csv_oxu(self):
        filepath = filedialog.askopenfilename(title="CSV seç", filetypes=[("CSV Faylları", "*.csv")])
        if not filepath:
            return

        with open(filepath, mode='r', newline='', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            self.melumatlar = list(reader)
        self.goster_pencere()

if __name__ == '__main__':
    app = InfoForm()
    app.mainloop()