'use client'

import { useState, useEffect, useMemo } from 'react'
import { toast } from 'react-toastify'
import Link from 'next/link'

interface Student {
  id: string
  name: string
}

interface RecitationRecord {
  id: string
  studentId: string
  date: string
  fluent: boolean
  errors: string[]
}

const TAJVEED_RULES = [
  'Makhraj (ماخرج)',
  'Sifat (صفة)',
  'Idgham (إدغام)',
  'Ikhfa (إخفاء)',
  'Tanveen (التنوين)',
  'Madd (المد)',
  'Ghunnah (الغنة)',
  'Qalqalah (القلقلة)',
  'Hamza (الهمزة)',
  'Raa (الراء)',
  'Lam (اللام)',
  'Noon (النون)'
]

export default function Recitation() {
  const [students, setStudents] = useState<Student[]>([])
  const [recitations, setRecitations] = useState<RecitationRecord[]>([])
  const [selectedStudent, setSelectedStudent] = useState('')
  const [view, setView] = useState<'list' | 'detail'>('list')
  const [detailStudent, setDetailStudent] = useState<Student | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterFluent, setFilterFluent] = useState<'all' | 'fluent' | 'errors'>('all')

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const PAGE_SIZE = 20

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('students') || '[]')
    const rec = JSON.parse(localStorage.getItem('recitations') || '[]')
    setStudents(saved)
    setRecitations(rec)
  }, [])

  const startRecitation = () => {
    if (!selectedStudent) {
      toast.warning('⚠️ Talaba tanlang!')
      return
    }
    setView('detail')
  }

  const endRecitation = (isFluent: boolean, errors: string[]) => {
    if (!selectedStudent) return

    const student = students.find(s => s.id === selectedStudent)
    const record: RecitationRecord = {
      id: Date.now().toString(),
      studentId: selectedStudent,
      date: new Date().toISOString().split('T')[0],
      fluent: isFluent,
      errors
    }

    const updated = [...recitations, record]
    setRecitations(updated)
    localStorage.setItem('recitations', JSON.stringify(updated))
    
    if (isFluent) {
      toast.success(`✅ ${student?.name} ravon o'qidi!`)
    } else {
      toast.info(`⚠️ ${student?.name} ${errors.length} xato bilan o'qidi`)
    }
    
    setView('list')
    setSelectedStudent('')
  }

  // Filtering & Pagination
  const filtered = useMemo(() => {
    let result = recitations

    if (filterFluent === 'fluent') {
      result = result.filter(r => r.fluent)
    } else if (filterFluent === 'errors') {
      result = result.filter(r => !r.fluent)
    }

    if (searchTerm) {
      result = result.filter(r => {
        const name = students.find(s => s.id === r.studentId)?.name || ''
        return name.toLowerCase().includes(searchTerm.toLowerCase())
      })
    }

    return result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [recitations, filterFluent, searchTerm, students])

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paginatedData = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const stats = useMemo(() => {
    const total = recitations.length
    const fluentCount = recitations.filter(r => r.fluent).length
    const errorCount = recitations.filter(r => !r.fluent).length
    const fluentPercent = total > 0 ? Math.round((fluentCount / total) * 100) : 0

    return { total, fluentCount, errorCount, fluentPercent }
  }, [recitations])

  const getStudentName = (id: string) => students.find(s => s.id === id)?.name || 'Noma\'lum'

  const getStudentRecitationStats = (studentId: string) => {
    const studentRecs = recitations.filter(r => r.studentId === studentId)
    const fluent = studentRecs.filter(r => r.fluent).length
    const errors = studentRecs.filter(r => !r.fluent).length
    return { total: studentRecs.length, fluent, errors }
  }

  if (view === 'detail' && selectedStudent) {
    return (
      <main className="container">
        <div className="header-section">
          <div>
            <h2>📖 {getStudentName(selectedStudent)} - Ravon O'qish</h2>
            <p>{new Date().toLocaleDateString('uz-UZ')}</p>
          </div>
          <button className="back-btn" onClick={() => { setView('list'); setSelectedStudent('') }}>← Ortga</button>
        </div>

        <div className="form-section">
          <h3>🎯 O'qish Natijasi</h3>
          <p style={{ marginBottom: '20px', fontSize: '16px' }}>Talaba o'qish jarayoni tugadi. Natija haqida ma'lumot kiriting:</p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
            <button
              onClick={() => endRecitation(true, [])}
              style={{ padding: '20px', fontSize: '18px', background: 'var(--success)', height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              ✅ Ravon O'qidi (Xatosiz)
            </button>
            <button
              onClick={() => setView('detail')}
              style={{ padding: '20px', fontSize: '18px', background: 'var(--warning)', height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onClickCapture={() => {
                const errorsList = TAJVEED_RULES.filter(rule => {
                  const checkbox = document.getElementById(`error-${rule}`) as HTMLInputElement
                  return checkbox?.checked
                })
                if (errorsList.length > 0 || confirm('Xatolar belgilang yoki "Xatosiz" tugmasi bosing')) {
                  endRecitation(false, errorsList)
                }
              }}
            >
              ⚠️ Xatolar Bilan O'qidi
            </button>
          </div>

          <h4 style={{ marginTop: '30px', marginBottom: '20px' }}>📋 Tajveed Xatolarini Belgilang (opsiyonal):</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px', marginBottom: '20px' }}>
            {TAJVEED_RULES.map(rule => (
              <div key={rule} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', background: 'var(--bg-card)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                <input
                  id={`error-${rule}`}
                  type="checkbox"
                  style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                />
                <label htmlFor={`error-${rule}`} style={{ cursor: 'pointer', flex: 1, margin: 0 }}>
                  {rule}
                </label>
              </div>
            ))}
          </div>

          <button
            onClick={() => {
              const errorsList = TAJVEED_RULES.filter(rule => {
                const checkbox = document.getElementById(`error-${rule}`) as HTMLInputElement
                return checkbox?.checked
              })
              endRecitation(false, errorsList)
            }}
            style={{ width: '100%', padding: '15px', fontSize: '16px' }}
          >
            ✅ Qayd Qilish va Tugatish
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="container">
      <div className="header-section">
        <div>
          <h2>📖 Ravon O'qish Kuzatuvi</h2>
          <p>Talabalarning Qur'on o'qish darajasini kuzating</p>
        </div>
        <Link href="/" style={{ textDecoration: 'none' }}>
          <button className="back-btn">← Ortga</button>
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div style={{ fontSize: '36px' }}>📊</div>
          <div className="number">{stats.total}</div>
          <p>Jami O'qishlar</p>
        </div>
        <div className="stat-card success">
          <div style={{ fontSize: '36px' }}>✅</div>
          <div className="number">{stats.fluentPercent}%</div>
          <p>Ravon O'qidi</p>
        </div>
        <div className="stat-card danger">
          <div style={{ fontSize: '36px' }}>⚠️</div>
          <div className="number">{stats.errorCount}</div>
          <p>Xatolar Bilan</p>
        </div>
      </div>

      <div className="form-section">
        <h3>🎤 Yangi O'qish Boshlash</h3>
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
        <button onClick={startRecitation} disabled={!selectedStudent}>
          🎤 O'qishni Boshlash
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px', marginBottom: '30px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>🔍 Izlash</label>
          <input
            type="text"
            placeholder="Talaba nomi..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1) }}
            style={{ marginBottom: 0 }}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>🏷️ Filter</label>
          <select
            value={filterFluent}
            onChange={(e) => { setFilterFluent(e.target.value as 'all' | 'fluent' | 'errors'); setCurrentPage(1) }}
            style={{ marginBottom: 0 }}
          >
            <option value="all">Barchasi</option>
            <option value="fluent">✅ Ravon O'qidi</option>
            <option value="errors">⚠️ Xatolar Bilan</option>
          </select>
        </div>
      </div>

      <h3 style={{ marginBottom: '20px' }}>📋 O'qish Tarixi ({filtered.length})</h3>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Talaba</th>
            <th>Sana</th>
            <th>Natija</th>
            <th>Xatolar</th>
          </tr>
        </thead>
        <tbody>
          {paginatedData.length > 0 ? (
            paginatedData.map((rec, idx) => (
              <tr key={rec.id}>
                <td style={{ fontWeight: 'bold' }}>{(currentPage - 1) * PAGE_SIZE + idx + 1}</td>
                <td>{getStudentName(rec.studentId)}</td>
                <td>{new Date(rec.date).toLocaleDateString('uz-UZ')}</td>
                <td>
                  <span className={`status-badge status-${rec.fluent ? 'present' : 'absent'}`}>
                    {rec.fluent ? '✅ Ravon' : '⚠️ Xatolar'}
                  </span>
                </td>
                <td>
                  {rec.errors.length > 0 ? (
                    <div style={{ fontSize: '13px', maxWidth: '200px' }}>
                      {rec.errors.map(e => (
                        <span key={e} style={{ display: 'inline-block', background: 'var(--warning)', color: 'white', padding: '2px 6px', borderRadius: '3px', marginRight: '4px', marginBottom: '4px', fontSize: '12px' }}>
                          {e}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span style={{ opacity: 0.6 }}>-</span>
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5} style={{ textAlign: 'center', padding: '30px' }}>
                Hech qanday o'qish qayd qilmagan
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '30px' }}>
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            style={{ background: currentPage === 1 ? '#bdc3c7' : 'var(--primary)' }}
          >
            ← Oldingi
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              style={{
                background: page === currentPage ? 'var(--primary)' : 'var(--border)',
                color: page === currentPage ? 'white' : 'var(--text)',
                padding: '8px 12px'
              }}
            >
              {page}
            </button>
          ))}
          <button
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            style={{ background: currentPage === totalPages ? '#bdc3c7' : 'var(--primary)' }}
          >
            Keyingi →
          </button>
        </div>
      )}
    </main>
  )
}
