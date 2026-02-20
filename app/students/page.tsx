'use client'

import { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import Link from 'next/link'

interface Student {
  id: string
  name: string
  joinDate: string
}

export default function Students() {
  const [students, setStudents] = useState<Student[]>([])
  const [newStudent, setNewStudent] = useState({ name: '' })
  const [search, setSearch] = useState('')

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('students') || '[]')
    setStudents(saved)
  }, [])

  const addStudent = () => {
    if (!newStudent.name.trim()) {
      toast.warning('⚠️ Talaba ismini kiritiniz!')
      return
    }
    
    const student: Student = {
      id: Date.now().toString(),
      name: newStudent.name,
      joinDate: new Date().toISOString().split('T')[0]
    }
    
    const updated = [...students, student]
    setStudents(updated)
    localStorage.setItem('students', JSON.stringify(updated))
    toast.success(`✅ "${newStudent.name}" qo'shildi!`)
    setNewStudent({ name: '' })
  }

  const deleteStudent = (id: string) => {
    const student = students.find(s => s.id === id)
    const updated = students.filter(s => s.id !== id)
    setStudents(updated)
    localStorage.setItem('students', JSON.stringify(updated))
    toast.error(`🗑️ "${student?.name}" o'chirildi`)
  }

  const filtered = students.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <main className="container">
      <div className="header-section">
        <div>
          <h2>👥 Talabalari ({students.length})</h2>
          <p>Har bir talaba uchun ma'lumotlarni boshqaring</p>
        </div>
        <Link href="/" style={{ textDecoration: 'none' }}>
          <button className="back-btn">← Ortga</button>
        </Link>
      </div>

      <div className="form-section">
        <h3>➕ Yangi Talaba Qo'shish</h3>
        <div className="form-group">
          <label>Talaba Ismi</label>
          <input
            type="text"
            placeholder="To'liq ismi..."
            value={newStudent.name}
            onChange={(e) => setNewStudent({ name: e.target.value })}
            onKeyPress={(e) => e.key === 'Enter' && addStudent()}
          />
        </div>
        <button onClick={addStudent}>✅ Talaba Qo'shish</button>
      </div>

      <input
        type="text"
        className="search-input"
        placeholder="🔍 Talaba nomi bo'yicha izlash..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Ism</th>
            <th>Ro'yxatga Olingan</th>
            <th>Amallar</th>
          </tr>
        </thead>
        <tbody>
          {filtered.length > 0 ? (
            filtered.map((student, idx) => (
              <tr key={student.id}>
                <td style={{ fontWeight: 'bold' }}>{idx + 1}</td>
                <td>{student.name}</td>
                <td>{new Date(student.joinDate).toLocaleDateString('uz-UZ')}</td>
                <td>
                  <button 
                    className="danger"
                    onClick={() => deleteStudent(student.id)}
                    style={{ padding: '6px 12px', fontSize: '14px' }}
                  >
                    🗑️ O'chirish
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4} style={{ textAlign: 'center', padding: '30px' }}>
                Hech qanday talaba topilmadi
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </main>
  )
}
