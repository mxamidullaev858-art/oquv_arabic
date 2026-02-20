'use client'

import { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import Link from 'next/link'

interface Student {
  id: string
  name: string
}

interface Attendance {
  id: string
  studentId: string
  date: string
  present: boolean
  notes: string
}

export default function Attendance() {
  const [students, setStudents] = useState<Student[]>([])
  const [attendance, setAttendance] = useState<Attendance[]>([])
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [currentMonth, setCurrentMonth] = useState(new Date().toISOString().slice(0, 7))

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('students') || '[]')
    const att = JSON.parse(localStorage.getItem('attendance') || '[]')
    setStudents(saved)
    setAttendance(att)
  }, [])

  const markAttendance = (studentId: string, present: boolean) => {
    const student = students.find(s => s.id === studentId)
    const existing = attendance.findIndex(a => a.studentId === studentId && a.date === selectedDate)
    
    let updated = [...attendance]
    if (existing >= 0) {
      updated[existing].present = present
    } else {
      updated.push({
        id: Date.now().toString(),
        studentId,
        date: selectedDate,
        present,
        notes: ''
      })
    }
    
    setAttendance(updated)
    localStorage.setItem('attendance', JSON.stringify(updated))
    
    const status = present ? '✅ Bor' : '❌ Yo\'q'
    toast.info(`${student?.name} - ${status}`)
  }

  const getStatus = (studentId: string) => {
    return attendance.find(a => a.studentId === studentId && a.date === selectedDate)?.present
  }

  const getMonthStats = (studentId: string) => {
    const count = attendance.filter(
      a => a.studentId === studentId && a.date.startsWith(currentMonth) && a.present
    ).length
    return count
  }

  return (
    <main className="container">
      <div className="header-section">
        <div>
          <h2>📅 Davomat Qaydlash</h2>
          <p>Kunlik davomatni belgilang va oylik statistika ko'ring</p>
        </div>
        <Link href="/" style={{ textDecoration: 'none' }}>
          <button className="back-btn">← Ortga</button>
        </Link>
      </div>

      <div className="form-section">
        <h3>🗓️ Sana va Davr Tanlang</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
          <div className="form-group">
            <label>Davomat Kunи</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Oylik Kuzatish</label>
            <input
              type="month"
              value={currentMonth}
              onChange={(e) => setCurrentMonth(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div style={{ marginBottom: '30px', padding: '15px', background: 'var(--bg-card)', borderRadius: '8px', border: '1px solid var(--border)' }}>
        <p style={{ margin: 0, fontWeight: '600' }}>
          📌 Tanlangan sana: <span style={{ color: 'var(--primary)', fontWeight: '700' }}>{new Date(selectedDate).toLocaleDateString('uz-UZ')}</span>
        </p>
      </div>

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Ism</th>
            <th>Bugun</th>
            <th>Bu oyda</th>
            <th>Amallar</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student, idx) => {
            const status = getStatus(student.id)
            const monthCount = getMonthStats(student.id)
            return (
              <tr key={student.id}>
                <td style={{ fontWeight: 'bold' }}>{idx + 1}</td>
                <td>{student.name}</td>
                <td>
                  <span className={`status-badge status-${status === true ? 'present' : status === false ? 'absent' : 'pending'}`}>
                    {status === true ? '✅ Bor' : status === false ? '❌ Yo\'q' : '⏳ Qayd qilmagan'}
                  </span>
                </td>
                <td style={{ fontWeight: '600' }}>
                  <span style={{ color: monthCount >= 15 ? 'var(--success)' : 'var(--warning)' }}>
                    {monthCount} kun
                  </span>
                </td>
                <td>
                  <button 
                    className={status === true ? 'success' : ''}
                    onClick={() => markAttendance(student.id, true)}
                    style={{ padding: '6px 12px', fontSize: '14px', marginRight: '6px' }}
                  >
                    ✅ Bor
                  </button>
                  <button 
                    className={status === false ? 'danger' : ''}
                    onClick={() => markAttendance(student.id, false)}
                    style={{ padding: '6px 12px', fontSize: '14px' }}
                  >
                    ❌ Yo'q
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      {students.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px', background: 'var(--bg-card)', borderRadius: '8px', marginTop: '20px' }}>
          <p style={{ fontSize: '18px', color: 'var(--text)', opacity: 0.6 }}>
            📝 Dastlab "Talabalari" bo'limida talabalarni qo'shib oling
          </p>
        </div>
      )}
    </main>
  )
}
