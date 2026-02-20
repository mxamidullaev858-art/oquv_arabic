// IndexedDB helper for better performance with large datasets
export interface Student {
  id: string
  name: string
  phone: string
  joinDate: string
}

export interface Attendance {
  id: string
  studentId: string
  date: string
  present: boolean
  notes: string
}

export interface ErrorRecord {
  id: string
  studentId: string
  date: string
  errorType: string
  description: string
}

export interface RecitationRecord {
  id: string
  studentId: string
  date: string
  fluent: boolean
  errors: string[]
}

const DB_NAME = 'TajveedDB'
const DB_VERSION = 1

let db: IDBDatabase | null = null

export async function initDB(): Promise<IDBDatabase> {
  if (db) return db

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      db = request.result
      resolve(db)
    }

    request.onupgradeneeded = (event) => {
      const idb = (event.target as IDBOpenDBRequest).result

      // Students store
      if (!idb.objectStoreNames.contains('students')) {
        idb.createObjectStore('students', { keyPath: 'id' })
      }

      // Attendance store
      if (!idb.objectStoreNames.contains('attendance')) {
        const attendanceStore = idb.createObjectStore('attendance', { keyPath: 'id' })
        attendanceStore.createIndex('studentId', 'studentId', { unique: false })
        attendanceStore.createIndex('date', 'date', { unique: false })
      }

      // Errors store
      if (!idb.objectStoreNames.contains('errors')) {
        const errorStore = idb.createObjectStore('errors', { keyPath: 'id' })
        errorStore.createIndex('studentId', 'studentId', { unique: false })
        errorStore.createIndex('date', 'date', { unique: false })
      }

      // Recitations store
      if (!idb.objectStoreNames.contains('recitations')) {
        const recitationStore = idb.createObjectStore('recitations', { keyPath: 'id' })
        recitationStore.createIndex('studentId', 'studentId', { unique: false })
        recitationStore.createIndex('date', 'date', { unique: false })
      }
    }
  })
}

// Students
export async function addStudent(student: Student): Promise<void> {
  const idb = await initDB()
  const tx = idb.transaction('students', 'readwrite')
  tx.objectStore('students').add(student)
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function getStudents(): Promise<Student[]> {
  const idb = await initDB()
  const tx = idb.transaction('students', 'readonly')
  const store = tx.objectStore('students')
  
  return new Promise((resolve, reject) => {
    const request = store.getAll()
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function deleteStudent(id: string): Promise<void> {
  const idb = await initDB()
  const tx = idb.transaction('students', 'readwrite')
  tx.objectStore('students').delete(id)
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

// Attendance
export async function addAttendance(attendance: Attendance): Promise<void> {
  const idb = await initDB()
  const tx = idb.transaction('attendance', 'readwrite')
  tx.objectStore('attendance').add(attendance)
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function getAttendance(): Promise<Attendance[]> {
  const idb = await initDB()
  const tx = idb.transaction('attendance', 'readonly')
  const store = tx.objectStore('attendance')
  
  return new Promise((resolve, reject) => {
    const request = store.getAll()
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function updateAttendance(attendance: Attendance): Promise<void> {
  const idb = await initDB()
  const tx = idb.transaction('attendance', 'readwrite')
  tx.objectStore('attendance').put(attendance)
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

// Errors
export async function addError(error: ErrorRecord): Promise<void> {
  const idb = await initDB()
  const tx = idb.transaction('errors', 'readwrite')
  tx.objectStore('errors').add(error)
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function getErrors(): Promise<ErrorRecord[]> {
  const idb = await initDB()
  const tx = idb.transaction('errors', 'readonly')
  const store = tx.objectStore('errors')
  
  return new Promise((resolve, reject) => {
    const request = store.getAll()
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function deleteError(id: string): Promise<void> {
  const idb = await initDB()
  const tx = idb.transaction('errors', 'readwrite')
  tx.objectStore('errors').delete(id)
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

// Recitations
export async function addRecitation(recitation: RecitationRecord): Promise<void> {
  const idb = await initDB()
  const tx = idb.transaction('recitations', 'readwrite')
  tx.objectStore('recitations').add(recitation)
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function getRecitations(): Promise<RecitationRecord[]> {
  const idb = await initDB()
  const tx = idb.transaction('recitations', 'readonly')
  const store = tx.objectStore('recitations')
  
  return new Promise((resolve, reject) => {
    const request = store.getAll()
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

// Sync functions for backward compatibility with localStorage
export async function syncFromLocalStorage(): Promise<void> {
  try {
    // Sync students
    const studentsLS = JSON.parse(localStorage.getItem('students') || '[]')
    for (const student of studentsLS) {
      try {
        await addStudent(student)
      } catch (e) {
        // Already exists, skip
      }
    }

    // Sync attendance
    const attendanceLS = JSON.parse(localStorage.getItem('attendance') || '[]')
    for (const att of attendanceLS) {
      try {
        await addAttendance(att)
      } catch (e) {
        // Already exists, skip
      }
    }

    // Sync errors
    const errorsLS = JSON.parse(localStorage.getItem('errors') || '[]')
    for (const err of errorsLS) {
      try {
        await addError(err)
      } catch (e) {
        // Already exists, skip
      }
    }

    // Sync recitations
    const recitationsLS = JSON.parse(localStorage.getItem('recitations') || '[]')
    for (const rec of recitationsLS) {
      try {
        await addRecitation(rec)
      } catch (e) {
        // Already exists, skip
      }
    }
  } catch (e) {
    console.error('Sync error:', e)
  }
}

export async function syncToLocalStorage(): Promise<void> {
  const students = await getStudents()
  const attendance = await getAttendance()
  const errors = await getErrors()
  const recitations = await getRecitations()

  localStorage.setItem('students', JSON.stringify(students))
  localStorage.setItem('attendance', JSON.stringify(attendance))
  localStorage.setItem('errors', JSON.stringify(errors))
  localStorage.setItem('recitations', JSON.stringify(recitations))
}
