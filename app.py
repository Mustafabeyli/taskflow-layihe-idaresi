from flask import Flask, render_template, request, redirect, url_for, flash
from datetime import datetime
import json
import os

app = Flask(__name__)
app.secret_key = 'your-secret-key-change-this'

# Data file to store notes
DATA_FILE = 'notes.json'

def load_notes():
    """Load notes from JSON file"""
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    return []

def save_notes(notes):
    """Save notes to JSON file"""
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(notes, f, ensure_ascii=False, indent=2)

@app.route('/')
def index():
    """Main page showing all notes"""
    notes = load_notes()
    today = datetime.now().date().strftime('%Y-%m-%d')
    
    # Add status information to each note
    for note in notes:
        if note['deadline'] and not note['completed']:
            if note['deadline'] < today:
                note['status'] = 'overdue'
            elif note['deadline'] == today:
                note['status'] = 'today'
            else:
                note['status'] = 'upcoming'
        else:
            note['status'] = 'normal'
    
    # Sort notes by deadline (earliest first, None deadlines last)
    notes.sort(key=lambda x: (x['deadline'] is None, x['deadline']))
    return render_template('index.html', notes=notes, today=today)

@app.route('/add', methods=['GET', 'POST'])
def add_note():
    """Add a new note"""
    if request.method == 'POST':
        title = request.form['title'].strip()
        content = request.form['content'].strip()
        deadline = request.form['deadline']
        
        if not title:
            flash('Başlıq boş ola bilməz!', 'error')
            return render_template('add_note.html')
        
        notes = load_notes()
        next_id = (max((n['id'] for n in notes), default=0) + 1)
        note = {
            'id': next_id,
            'title': title,
            'content': content,
            'deadline': deadline if deadline else None,
            'created_at': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
            'completed': False
        }
        
        notes.append(note)
        save_notes(notes)
        flash('Not əlavə edildi!', 'success')
        return redirect(url_for('index'))
    
    return render_template('add_note.html')

@app.route('/edit/<int:note_id>', methods=['GET', 'POST'])
def edit_note(note_id):
    """Edit an existing note"""
    notes = load_notes()
    note = next((n for n in notes if n['id'] == note_id), None)
    
    if not note:
        flash('Not tapılmadı!', 'error')
        return redirect(url_for('index'))
    
    if request.method == 'POST':
        note['title'] = request.form['title'].strip()
        note['content'] = request.form['content'].strip()
        note['deadline'] = request.form['deadline'] if request.form['deadline'] else None
        
        if not note['title']:
            flash('Başlıq boş ola bilməz!', 'error')
            return render_template('edit_note.html', note=note)
        
        save_notes(notes)
        flash('Not yeniləndi!', 'success')
        return redirect(url_for('index'))
    
    return render_template('edit_note.html', note=note)

@app.route('/delete/<int:note_id>')
def delete_note(note_id):
    """Delete a note"""
    notes = load_notes()
    notes = [n for n in notes if n['id'] != note_id]
    save_notes(notes)
    flash('Not silindi!', 'success')
    return redirect(url_for('index'))

@app.route('/toggle/<int:note_id>')
def toggle_completed(note_id):
    """Toggle note completion status"""
    notes = load_notes()
    note = next((n for n in notes if n['id'] == note_id), None)
    
    if note:
        note['completed'] = not note['completed']
        save_notes(notes)
        status = 'tamamlandı' if note['completed'] else 'tamamlanmadı'
        flash(f'Not {status} olaraq işarələndi!', 'success')
    
    return redirect(url_for('index'))

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5001)