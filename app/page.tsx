'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function Home() {
  const [stats, setStats] = useState({ totalStudents: 0, thisMonth: 0, errors: 0 })

  useEffect(() => {
    const students = JSON.parse(localStorage.getItem('students') || '[]')
    const attendance = JSON.parse(localStorage.getItem('attendance') || '[]')
    const errors = JSON.parse(localStorage.getItem('errors') || '[]')
    
    const currentMonth = new Date().toISOString().slice(0, 7)
    const monthAttendance = attendance.filter((a: any) => a.date.startsWith(currentMonth))
    
    setStats({
      totalStudents: students.length,
      thisMonth: monthAttendance.length,
      errors: errors.length
    })
  }, [])

  return (
    <main className="container">
      <div className="header-section">
        <div>
          <h2>Tajveed Davomat Tizimiga Xush Kelibsiz</h2>
          <p>300+ talabayi boshqarish uchun mo'ljallangan zamonaviy tizim</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div style={{ fontSize: '36px' }}>👥</div>
          <div className="number">{stats.totalStudents}</div>
          <p>Jami Talabalari</p>
        </div>
        <div className="stat-card success">
          <div style={{ fontSize: '36px' }}>📅</div>
          <div className="number">{stats.thisMonth}</div>
          <p>Bu Oyda Davomat</p>
        </div>
        <div className="stat-card danger">
          <div style={{ fontSize: '36px' }}>⚠️</div>
          <div className="number">{stats.errors}</div>
          <p>Aniqlangan Xatolar</p>
        </div>
      </div>

      <div className="button-grid">
        <Link href="/students" style={{ textDecoration: 'none' }}>
          <button>👥 Talabalari</button>
        </Link>
        <Link href="/attendance" style={{ textDecoration: 'none' }}>
          <button>📅 Davomat</button>
        </Link>
        <Link href="/recitation" style={{ textDecoration: 'none' }}>
          <button>📖 Ravon O'qish</button>
        </Link>
        <Link href="/errors" style={{ textDecoration: 'none' }}>
          <button>⚠️ Xatolar</button>
        </Link>
      </div>

      <div style={{ marginTop: '60px', padding: '40px', borderRadius: '12px', background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <h3 style={{ fontSize: '24px', marginBottom: '20px' }}>🚀 Xususiyatlari</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
          <div>
            <h4 style={{ color: 'var(--primary)', marginBottom: '10px' }}>📊 Katta Hajmdagi Ma'lumot</h4>
            <p>300+ talabaning ma'lumotlarini boshqaring</p>
          </div>
          <div>
            <h4 style={{ color: 'var(--primary)', marginBottom: '10px' }}>📅 Oylik Kuzatish</h4>
            <p>Har oy davomati bilan statistika</p>
          </div>
          <div>
            <h4 style={{ color: 'var(--primary)', marginBottom: '10px' }}>❌ Xato Qaydlash</h4>
            <p>Tajveed xatolarini aniqlab qayd qiling</p>
          </div>
          <div>
            <h4 style={{ color: 'var(--primary)', marginBottom: '10px' }}>💾 Lokal Saqlash</h4>
            <p>Ma'lumotlar browserda saqlanadi</p>
          </div>
          <div>
            <h4 style={{ color: 'var(--primary)', marginBottom: '10px' }}>🌓 Dark/Light Tema</h4>
            <p>Qulaylikka mos rejim tanlang</p>
          </div>
          <div>
            <h4 style={{ color: 'var(--primary)', marginBottom: '10px' }}>📱 Responsive Dizayn</h4>
            <p>Barcha qurilmada ishlaydi</p>
          </div>
        </div>
      </div>
    </main>
  )
}
