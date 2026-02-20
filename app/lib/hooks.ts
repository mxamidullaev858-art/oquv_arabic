import { useEffect, useState } from 'react'
import {
  getStudents,
  getAttendance,
  getErrors,
  getRecitations,
  syncFromLocalStorage,
  type Student,
  type Attendance,
  type ErrorRecord,
  type RecitationRecord
} from './db'

export function useStudents() {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        // First try to sync from localStorage
        await syncFromLocalStorage()
        // Then get from IndexedDB
        const data = await getStudents()
        setStudents(data)
      } catch (e) {
        // Fallback to localStorage
        const data = JSON.parse(localStorage.getItem('students') || '[]')
        setStudents(data)
      }
      setLoading(false)
    }

    loadData()
  }, [])

  return { students, loading }
}

export function useAttendance() {
  const [attendance, setAttendance] = useState<Attendance[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        await syncFromLocalStorage()
        const data = await getAttendance()
        setAttendance(data)
      } catch (e) {
        const data = JSON.parse(localStorage.getItem('attendance') || '[]')
        setAttendance(data)
      }
      setLoading(false)
    }

    loadData()
  }, [])

  return { attendance, loading }
}

export function useErrors() {
  const [errors, setErrors] = useState<ErrorRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        await syncFromLocalStorage()
        const data = await getErrors()
        setErrors(data)
      } catch (e) {
        const data = JSON.parse(localStorage.getItem('errors') || '[]')
        setErrors(data)
      }
      setLoading(false)
    }

    loadData()
  }, [])

  return { errors, loading }
}

export function useRecitations() {
  const [recitations, setRecitations] = useState<RecitationRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        await syncFromLocalStorage()
        const data = await getRecitations()
        setRecitations(data)
      } catch (e) {
        const data = JSON.parse(localStorage.getItem('recitations') || '[]')
        setRecitations(data)
      }
      setLoading(false)
    }

    loadData()
  }, [])

  return { recitations, loading }
}
