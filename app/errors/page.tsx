'use client'

import { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import Link from 'next/link'

interface Student {
  id: string
  name: string
}

interface ErrorRecord {
  id: string
  studentId: string
  date: string
  errorType: string
  description: string
}

const ERROR_TYPES = [
  'Makhraj xatosi',
  'Tajveed qoidasi',
  'Ikhfa xatosi',
  'Idgham xatosi',
  'Tanveen xatosi',
  'Boshqa'
]

export default function Errors() {
  const [students, setStudents] = useState<Student[]>([])
  const [errors, setErrors] = useState<ErrorRecord[]>([])
  const [selectedStudent, setSelectedStudent] = useState('')
  const [newError, setNewError] = useState({
    errorType: '',
    description: ''
  })
  const [filter, setFilter] = useState('')

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('students') || '[]')
    const err = JSON.parse(localStorage.getItem('errors') || '[]')
    setStudents(saved)
    setErrors(err)
  }, [])

  const addError = () => {
    if (!selectedStudent) {
      toast.warning('⚠️ Talaba tanlang!')
      return
    }
    if (!newError.errorType) {
      toast.warning('⚠️ Xato turini tanlang!')
      return
    }

    const student = students.find(s => s.id === selectedStudent)
    const error: ErrorRecord = {
      id: Date.now().toString(),
      studentId: selectedStudent,
      date: new Date().toISOString().split('T')[0],
      errorType: newError.errorType,
      description: newError.description
    }

    const updated = [...errors, error]
    setErrors(updated)
    localStorage.setItem('errors', JSON.stringify(updated))
    toast.success(`✅ ${student?.name} uchun xato qayd qilindi`)
    setNewError({ errorType: '', description: '' })
  }

  const deleteError = (id: string) => {
    const error = errors.find(e => e.id === id)
    const student = students.find(s => s.id === error?.studentId)
    const updated = errors.filter(e => e.id !== id)
    setErrors(updated)
    localStorage.setItem('errors', JSON.stringify(updated))
    toast.error(`🗑️ Xato o'chirildi`)
  }

  const getStudentName = (id: string) => {
    return students.find(s => s.id === id)?.name || 'Noma\'lum'
  }

  const filtered = errors.filter(e => {
    const student = getStudentName(e.studentId).toLowerCase()
    return student.includes(filter.toLowerCase())
  })

  const getStudentErrors = (studentId: string) => {
    return errors.filter(e => e.studentId === studentId).length
  }

  return (
    <main className="container">
      <div className="header-section">
        <div>
          <h2>⚠️ Tajveed Xatolari ({errors.length})</h2>
          <p>Har bir xato uchun tafsil va statistika</p>
        </div>
        <Link href="/" style={{ textDecoration: 'none' }}>
          <button className="back-btn">← Ortga</button>
        </Link>
      </div>

      <div className="form-section">
        <h3>➕ Xato Qaydlash</h3>
        <div className="form-group">
          <label>Talaba Tanlang</label>
          <select
            value={selectedStudent}
            onChange={(e) => setSelectedStudent(e.target.value)}
          >
            <option value="">Talaba tanlang...</option>
            {students.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Xato Turi</label>
          <select
            value={newError.errorType}
            onChange={(e) => setNewError({ ...newError, errorType: e.target.value })}
          >
            <option value="">Xato turini tanlang...</option>
            {ERROR_TYPES.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Xato Tafsili</label>
          <textarea
            value={newError.description}
            onChange={(e) => setNewError({ ...newError, description: e.target.value })}
            placeholder="Xato nima edi va qanday to'g'rilash kerak..."
          />
        </div>

        <button onClick={addError}>✅ Xatoni Qayd Qilish</button>
      </div>

      <input
        type="text"
        className="search-input"
        placeholder="🔍 Talaba nomi bo'yicha izlash..."
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />

      <div style={{ marginBottom: '30px' }}>
        <h3 style={{ marginBottom: '20px' }}>📊 Talabalar bo'yicha Xato Statistikasi</h3>
        <div className="error-grid">
          {students.map(student => {
            const errorCount = getStudentErrors(student.id)
            const severity = errorCount > 10 ? 'danger' : errorCount > 5 ? 'warning' : 'success'
            return (
              <div key={student.id} className="error-card">
                <h4>{student.name}</h4>
                <div className="count" style={{ 
                  color: severity === 'danger' ? 'var(--danger)' : severity === 'warning' ? 'var(--warning)' : 'var(--success)'
                }}>
                  {errorCount}
                </div>
                <p style={{ fontSize: '14px', opacity: 0.7 }}>
                  {errorCount === 0 ? '✨ Xato yo\'q' : errorCount === 1 ? '1 xato' : `${errorCount} xato`}
                </p>
              </div>
            )
          })}
        </div>
      </div>

      <div>
        <h3 style={{ marginBottom: '20px' }}>📋 Barcha Xatolar</h3>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Talaba</th>
              <th>Sana</th>
              <th>Xato Turi</th>
              <th>Tafsifi</th>
              <th>Amallar</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length > 0 ? (
              filtered.map((error, idx) => (
                <tr key={error.id}>
                  <td style={{ fontWeight: 'bold' }}>{idx + 1}</td>
                  <td>{getStudentName(error.studentId)}</td>
                  <td>{new Date(error.date).toLocaleDateString('uz-UZ')}</td>
                  <td>
                    <span style={{ background: 'var(--primary)', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '13px', fontWeight: '600' }}>
                      {error.errorType}
                    </span>
                  </td>
                  <td style={{ maxWidth: '300px', whiteSpace: 'normal' }}>
                    {error.description.length > 50 ? error.description.substring(0, 50) + '...' : error.description}
                  </td>
                  <td>
                    <button 
                      className="danger"
                      onClick={() => deleteError(error.id)}
                      style={{ padding: '6px 12px', fontSize: '14px' }}
                    >
                      🗑️ O'chirish
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '30px' }}>
                  {errors.length === 0 ? '✨ Hech qanday xato qayd qilmagan' : 'Izlanayotgan xato topilmadi'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  )
}
