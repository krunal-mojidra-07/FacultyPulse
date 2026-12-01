import { useEffect, useRef, useState } from 'react'
import { apiRequest } from '../../api/api.js'
import Card from '../common/Card.jsx'
import EmptyState from '../common/EmptyState.jsx'

import './AdminPanel.css'

const EMPTY_DEPARTMENT = {
  name: '',
  code: '',
}

const EMPTY_FACULTY = {
  employeeId: '',
  name: '',
  email: '',
  department: '',
  designation: 'Faculty',
}

const EMPTY_SUBJECT = {
  code: '',
  name: '',
  department: '',
  credits: 0,
}

const EMPTY_ASSIGNMENT = {
  faculty: '',
  subject: '',
  department: '',
  semester: '',
  section: '',
  academicYear: '',
}

export default function AdminPanel() {
  const [departments, setDepartments] = useState([])
  const [faculty, setFaculty] = useState([])
  const [subjects, setSubjects] = useState([])
  const [assignments, setAssignments] = useState([])

  const [departmentForm, setDepartmentForm] =
    useState(EMPTY_DEPARTMENT)

  const [facultyForm, setFacultyForm] =
    useState(EMPTY_FACULTY)

  const [subjectForm, setSubjectForm] =
    useState(EMPTY_SUBJECT)

  const [assignmentForm, setAssignmentForm] =
    useState(EMPTY_ASSIGNMENT)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [editingType, setEditingType] = useState(null)
  const [editingId, setEditingId] = useState(null)

  // ==========================================================
  // EDIT FORM REFS
  // ==========================================================

  const departmentFormRef = useRef(null)
  const facultyFormRef = useRef(null)
  const subjectFormRef = useRef(null)
  const assignmentFormRef = useRef(null)

  // ==========================================================
  // LOAD DATA
  // ==========================================================

  async function loadData(showLoader = false) {
    const scrollPosition = window.scrollY

    try {
      if (showLoader) {
        setLoading(true)
        setError('')
      }

      const [
        departmentData,
        facultyData,
        subjectData,
        assignmentData,
      ] = await Promise.all([
        apiRequest('/departments?includeInactive=true'),
        apiRequest('/faculty?includeInactive=true'),
        apiRequest('/subjects?includeInactive=true'),
        apiRequest(
          '/teaching-assignments?includeInactive=true'
        ),
      ])

      setDepartments(
        departmentData.departments ||
        departmentData.results ||
        departmentData.data ||
        []
      )

      setFaculty(
        facultyData.faculty ||
        facultyData.results ||
        facultyData.data ||
        []
      )

      setSubjects(
        subjectData.subjects ||
        subjectData.results ||
        subjectData.data ||
        []
      )

      setAssignments(
        assignmentData.assignments ||
        assignmentData.results ||
        assignmentData.data ||
        []
      )

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.scrollTo(0, scrollPosition)
        })
      })
    } catch (err) {
      setError(
        err.message ||
        'Failed to load admin data.'
      )
    } finally {
      if (showLoader) {
        setLoading(false)
      }
    }
  }

  useEffect(() => {
    loadData(true)
  }, [])

  // ==========================================================
  // NOTIFICATIONS
  // ==========================================================

  function showMessage(text) {
    setError('')
    setMessage(text)

    setTimeout(() => {
      setMessage('')
    }, 3000)
  }

  function showError(text) {
    setMessage('')
    setError(text)
  }

  // ==========================================================
  // SCROLL TO EDIT FORM
  // ==========================================================

  function scrollToEditForm(formRef) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!formRef.current) return

        const elementTop =
          formRef.current.getBoundingClientRect().top +
          window.scrollY

        const offset = 100

        window.scrollTo({
          top: Math.max(0, elementTop - offset),
          behavior: 'smooth',
        })
      })
    })
  }

  // ==========================================================
  // CANCEL EDIT
  // ==========================================================

  function cancelEdit() {
    setEditingType(null)
    setEditingId(null)

    setDepartmentForm({
      ...EMPTY_DEPARTMENT,
    })

    setFacultyForm({
      ...EMPTY_FACULTY,
    })

    setSubjectForm({
      ...EMPTY_SUBJECT,
    })

    setAssignmentForm({
      ...EMPTY_ASSIGNMENT,
    })
  }

  // ==========================================================
  // DEPARTMENT
  // ==========================================================

  function startEditDepartment(department) {
    setEditingType('department')
    setEditingId(department._id)

    setDepartmentForm({
      name: department.name || '',
      code: department.code || '',
    })

    scrollToEditForm(departmentFormRef)
  }

  async function saveDepartment(e) {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')

      const isEditing =
        editingType === 'department'

      await apiRequest(
        isEditing
          ? `/departments/${editingId}`
          : '/departments',
        {
          method: isEditing ? 'PUT' : 'POST',

          body: JSON.stringify({
            name: departmentForm.name,
            code: departmentForm.code,
          }),
        }
      )

      cancelEdit()

      await loadData()

      showMessage(
        isEditing
          ? 'Department updated successfully.'
          : 'Department added successfully.'
      )
    } catch (err) {
      showError(
        err.message ||
        'Failed to save department.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function deactivateDepartment(id) {
    const scrollPosition = window.scrollY

    if (
      !window.confirm(
        'Are you sure you want to deactivate this department?'
      )
    ) {
      return
    }

    try {
      setSaving(true)

      await apiRequest(
        `/departments/${id}`,
        {
          method: 'DELETE',
        }
      )

      await loadData()

      restoreScroll(scrollPosition)

      showMessage(
        'Department deactivated successfully.'
      )
    } catch (err) {
      showError(
        err.message ||
        'Failed to deactivate department.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function activateDepartment(id) {
    const scrollPosition = window.scrollY

    try {
      setSaving(true)

      await apiRequest(
        `/departments/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            isActive: true,
          }),
        }
      )

      await loadData()

      restoreScroll(scrollPosition)

      showMessage(
        'Department activated successfully.'
      )
    } catch (err) {
      showError(
        err.message ||
        'Failed to activate department.'
      )
    } finally {
      setSaving(false)
    }
  }

  // ==========================================================
  // FACULTY
  // ==========================================================

  function startEditFaculty(person) {
    setEditingType('faculty')
    setEditingId(person._id)

    setFacultyForm({
      employeeId: person.employeeId || '',
      name: person.name || '',
      email: person.email || '',
      department:
        person.department?._id ||
        person.department ||
        '',
      designation:
        person.designation ||
        'Faculty',
    })

    scrollToEditForm(facultyFormRef)
  }

  async function saveFaculty(e) {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')

      const isEditing =
        editingType === 'faculty'

      await apiRequest(
        isEditing
          ? `/faculty/${editingId}`
          : '/faculty',
        {
          method: isEditing ? 'PUT' : 'POST',

          body: JSON.stringify({
            employeeId:
              facultyForm.employeeId,

            name:
              facultyForm.name,

            email:
              facultyForm.email,

            department:
              facultyForm.department,

            designation:
              facultyForm.designation,
          }),
        }
      )

      cancelEdit()

      await loadData()

      showMessage(
        isEditing
          ? 'Faculty updated successfully.'
          : 'Faculty added successfully.'
      )
    } catch (err) {
      showError(
        err.message ||
        'Failed to save faculty.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function deactivateFaculty(id) {
    const scrollPosition = window.scrollY

    if (
      !window.confirm(
        'Are you sure you want to deactivate this faculty member?'
      )
    ) {
      return
    }

    try {
      setSaving(true)

      await apiRequest(
        `/faculty/${id}`,
        {
          method: 'DELETE',
        }
      )

      await loadData()

      restoreScroll(scrollPosition)

      showMessage(
        'Faculty deactivated successfully.'
      )
    } catch (err) {
      showError(
        err.message ||
        'Failed to deactivate faculty.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function activateFaculty(id) {
    const scrollPosition = window.scrollY

    try {
      setSaving(true)

      await apiRequest(
        `/faculty/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            isActive: true,
          }),
        }
      )

      await loadData()

      restoreScroll(scrollPosition)

      showMessage(
        'Faculty activated successfully.'
      )
    } catch (err) {
      showError(
        err.message ||
        'Failed to activate faculty.'
      )
    } finally {
      setSaving(false)
    }
  }

  // ==========================================================
  // SUBJECT
  // ==========================================================

  function startEditSubject(subject) {
    setEditingType('subject')
    setEditingId(subject._id)

    setSubjectForm({
      code: subject.code || '',
      name: subject.name || '',

      department:
        subject.department?._id ||
        subject.department ||
        '',

      credits:
        subject.credits ?? 0,
    })

    scrollToEditForm(subjectFormRef)
  }

  async function saveSubject(e) {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')

      const isEditing =
        editingType === 'subject'

      await apiRequest(
        isEditing
          ? `/subjects/${editingId}`
          : '/subjects',
        {
          method: isEditing ? 'PUT' : 'POST',

          body: JSON.stringify(
            isEditing
              ? {
                  name:
                    subjectForm.name,

                  department:
                    subjectForm.department,

                  credits:
                    Number(
                      subjectForm.credits
                    ),
                }
              : {
                  code:
                    subjectForm.code,

                  name:
                    subjectForm.name,

                  department:
                    subjectForm.department,

                  credits:
                    Number(
                      subjectForm.credits
                    ),
                }
          ),
        }
      )

      cancelEdit()

      await loadData()

      showMessage(
        isEditing
          ? 'Subject updated successfully.'
          : 'Subject added successfully.'
      )
    } catch (err) {
      showError(
        err.message ||
        'Failed to save subject.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function deactivateSubject(id) {
    const scrollPosition = window.scrollY

    if (
      !window.confirm(
        'Are you sure you want to deactivate this subject?'
      )
    ) {
      return
    }

    try {
      setSaving(true)

      await apiRequest(
        `/subjects/${id}`,
        {
          method: 'DELETE',
        }
      )

      await loadData()

      restoreScroll(scrollPosition)

      showMessage(
        'Subject deactivated successfully.'
      )
    } catch (err) {
      showError(
        err.message ||
        'Failed to deactivate subject.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function activateSubject(id) {
    const scrollPosition = window.scrollY

    try {
      setSaving(true)

      await apiRequest(
        `/subjects/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            isActive: true,
          }),
        }
      )

      await loadData()

      restoreScroll(scrollPosition)

      showMessage(
        'Subject activated successfully.'
      )
    } catch (err) {
      showError(
        err.message ||
        'Failed to activate subject.'
      )
    } finally {
      setSaving(false)
    }
  }

  // ==========================================================
  // TEACHING ASSIGNMENT
  // ==========================================================

  function startEditAssignment(assignment) {
    setEditingType('assignment')
    setEditingId(assignment._id)

    setAssignmentForm({
      faculty:
        assignment.faculty?._id ||
        assignment.faculty ||
        '',

      subject:
        assignment.subject?._id ||
        assignment.subject ||
        '',

      department:
        assignment.department?._id ||
        assignment.department ||
        '',

      semester:
        assignment.semester || '',

      section:
        assignment.section || '',

      academicYear:
        assignment.academicYear || '',
    })

    scrollToEditForm(assignmentFormRef)
  }

  async function saveAssignment(e) {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')

      const isEditing =
        editingType === 'assignment'

      await apiRequest(
        isEditing
          ? `/teaching-assignments/${editingId}`
          : '/teaching-assignments',
        {
          method: isEditing ? 'PUT' : 'POST',

          body: JSON.stringify({
            faculty:
              assignmentForm.faculty,

            subject:
              assignmentForm.subject,

            department:
              assignmentForm.department,

            semester:
              Number(
                assignmentForm.semester
              ),

            section:
              assignmentForm.section,

            academicYear:
              assignmentForm.academicYear,
          }),
        }
      )

      cancelEdit()

      await loadData()

      showMessage(
        isEditing
          ? 'Teaching assignment updated successfully.'
          : 'Teaching assignment added successfully.'
      )
    } catch (err) {
      showError(
        err.message ||
        'Failed to save teaching assignment.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function deactivateAssignment(id) {
    const scrollPosition = window.scrollY

    if (
      !window.confirm(
        'Are you sure you want to deactivate this teaching assignment?'
      )
    ) {
      return
    }

    try {
      setSaving(true)

      await apiRequest(
        `/teaching-assignments/${id}`,
        {
          method: 'DELETE',
        }
      )

      await loadData()

      restoreScroll(scrollPosition)

      showMessage(
        'Teaching assignment deactivated successfully.'
      )
    } catch (err) {
      showError(
        err.message ||
        'Failed to deactivate teaching assignment.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function activateAssignment(id) {
    const scrollPosition = window.scrollY

    try {
      setSaving(true)

      await apiRequest(
        `/teaching-assignments/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            isActive: true,
          }),
        }
      )

      await loadData()

      restoreScroll(scrollPosition)

      showMessage(
        'Teaching assignment activated successfully.'
      )
    } catch (err) {
      showError(
        err.message ||
        'Failed to activate teaching assignment.'
      )
    } finally {
      setSaving(false)
    }
  }

  // ==========================================================
  // SCROLL RESTORE
  // ==========================================================

  function restoreScroll(position) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.scrollTo(0, position)
      })
    })
  }

  // ==========================================================
  // STATUS BADGE
  // ==========================================================

  function StatusBadge({ active }) {
    return (
      <span
        className={
          active
            ? 'admin-status active'
            : 'admin-status inactive'
        }
      >
        {active ? 'Active' : 'Inactive'}
      </span>
    )
  }

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return (
      <div className="admin-page">
        <EmptyState
          title="Loading administration panel..."
          message="Fetching departments, faculty, subjects and teaching assignments."
        />
      </div>
    )
  }

  // ==========================================================
  // UI
  // ==========================================================

  return (
    <div className="admin-page">

      {/* ======================================================
          HEADER
          ====================================================== */}

      <div className="admin-header">
        <div>
          <span className="section-eyebrow">
            ADMINISTRATION
          </span>

          <h1>
            Management Panel
          </h1>

          <p>
            Manage academic data used by
            FacultyPulse.
          </p>
        </div>
      </div>

      {/* ======================================================
          SUCCESS MESSAGE
          ====================================================== */}

      {message && (
        <div className="admin-success">

          <span className="toast-icon">
            ✓
          </span>

          <span>
            {message}
          </span>

          <button
            type="button"
            className="toast-close"
            onClick={() =>
              setMessage('')
            }
          >
            ×
          </button>

        </div>
      )}

      {/* ======================================================
          ERROR MESSAGE
          ====================================================== */}

      {error && (
        <div className="admin-error">

          <span className="toast-icon">
            !
          </span>

          <span>
            {error}
          </span>

          <button
            type="button"
            className="toast-close"
            onClick={() =>
              setError('')
            }
          >
            ×
          </button>

        </div>
      )}

      {/* ======================================================
          DEPARTMENTS
          ====================================================== */}

      <Card
        title="Departments"
        subtitle={`${departments.length} departments`}
      >

        <form
          ref={departmentFormRef}
          className="admin-form department-form"
          onSubmit={saveDepartment}
        >

          <input
            placeholder="Department name"
            value={departmentForm.name}
            required
            onChange={(e) =>
              setDepartmentForm({
                ...departmentForm,
                name: e.target.value,
              })
            }
          />

          <input
            placeholder="Code e.g. CSE"
            value={departmentForm.code}
            required
            onChange={(e) =>
              setDepartmentForm({
                ...departmentForm,
                code: e.target.value,
              })
            }
          />

          <div className="form-actions">

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {editingType === 'department'
                ? 'Update Department'
                : 'Add Department'}
            </button>

            {editingType === 'department' && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={cancelEdit}
              >
                Cancel
              </button>
            )}

          </div>

        </form>

        <div className="admin-table">

          <div className="admin-table-header department-grid">

            <span>
              Department
            </span>

            <span>
              Code
            </span>

            <span>
              Status
            </span>

            <span>
              Actions
            </span>

          </div>

          {departments.map(
            (department) => (
              <div
                className="admin-table-row department-grid"
                key={department._id}
              >

                <strong>
                  {department.name}
                </strong>

                <span>
                  {department.code}
                </span>

                <span>
                  <StatusBadge
                    active={
                      department.isActive !== false
                    }
                  />
                </span>

                <div className="admin-actions">

                  <button
                    type="button"
                    className="action-edit"
                    disabled={saving}
                    onClick={() =>
                      startEditDepartment(
                        department
                      )
                    }
                  >
                    ✏️ Edit
                  </button>

                  {department.isActive !== false ? (
                    <button
                      type="button"
                      className="action-deactivate"
                      disabled={saving}
                      onClick={() =>
                        deactivateDepartment(
                          department._id
                        )
                      }
                    >
                      🔴 Deactivate
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="action-activate"
                      disabled={saving}
                      onClick={() =>
                        activateDepartment(
                          department._id
                        )
                      }
                    >
                      🟢 Activate
                    </button>
                  )}

                </div>

              </div>
            )
          )}

        </div>
      </Card>

      {/* ======================================================
          FACULTY
          ====================================================== */}

      <Card
        title="Faculty"
        subtitle={`${faculty.length} faculty members`}
      >

        <form
          ref={facultyFormRef}
          className="admin-form faculty-form"
          onSubmit={saveFaculty}
        >

          <input
            placeholder="Employee ID"
            value={facultyForm.employeeId}
            required
            disabled={
              editingType === 'faculty'
            }
            onChange={(e) =>
              setFacultyForm({
                ...facultyForm,
                employeeId:
                  e.target.value,
              })
            }
          />

          <input
            placeholder="Faculty name"
            value={facultyForm.name}
            required
            onChange={(e) =>
              setFacultyForm({
                ...facultyForm,
                name: e.target.value,
              })
            }
          />

          <input
            type="email"
            placeholder="Email"
            value={facultyForm.email}
            onChange={(e) =>
              setFacultyForm({
                ...facultyForm,
                email: e.target.value,
              })
            }
          />

          <select
            value={facultyForm.department}
            required
            onChange={(e) =>
              setFacultyForm({
                ...facultyForm,
                department:
                  e.target.value,
              })
            }
          >
            <option value="">
              Select department
            </option>

            {departments
              .filter(
                (department) =>
                  department.isActive !== false
              )
              .map((department) => (
                <option
                  key={department._id}
                  value={department._id}
                >
                  {department.name}
                </option>
              ))}
          </select>

          <input
            placeholder="Designation"
            value={facultyForm.designation}
            onChange={(e) =>
              setFacultyForm({
                ...facultyForm,
                designation:
                  e.target.value,
              })
            }
          />

          <div className="form-actions">

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {editingType === 'faculty'
                ? 'Update Faculty'
                : 'Add Faculty'}
            </button>

            {editingType === 'faculty' && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={cancelEdit}
              >
                Cancel
              </button>
            )}

          </div>

        </form>

        <div className="admin-table">

          <div className="admin-table-header faculty-grid">

            <span>
              Faculty
            </span>

            <span>
              Employee ID
            </span>

            <span>
              Department
            </span>

            <span>
              Designation
            </span>

            <span>
              Status
            </span>

            <span>
              Actions
            </span>

          </div>

          {faculty.map(
            (person) => (
              <div
                className="admin-table-row faculty-grid"
                key={person._id}
              >

                <strong>
                  {person.name}
                </strong>

                <span>
                  {person.employeeId}
                </span>

                <span>
                  {person.department?.name ||
                    '—'}
                </span>

                <span>
                  {person.designation ||
                    'Faculty'}
                </span>

                <span>
                  <StatusBadge
                    active={
                      person.isActive !== false
                    }
                  />
                </span>

                <div className="admin-actions">

                  <button
                    type="button"
                    className="action-edit"
                    disabled={saving}
                    onClick={() =>
                      startEditFaculty(
                        person
                      )
                    }
                  >
                    ✏️ Edit
                  </button>

                  {person.isActive !== false ? (
                    <button
                      type="button"
                      className="action-deactivate"
                      disabled={saving}
                      onClick={() =>
                        deactivateFaculty(
                          person._id
                        )
                      }
                    >
                      🔴 Deactivate
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="action-activate"
                      disabled={saving}
                      onClick={() =>
                        activateFaculty(
                          person._id
                        )
                      }
                    >
                      🟢 Activate
                    </button>
                  )}

                </div>

              </div>
            )
          )}

        </div>
      </Card>

      {/* ======================================================
          SUBJECTS
          ====================================================== */}

      <Card
        title="Subjects"
        subtitle={`${subjects.length} subjects`}
      >

        <form
          ref={subjectFormRef}
          className="admin-form subject-form"
          onSubmit={saveSubject}
        >

          <input
            placeholder="Subject code"
            value={subjectForm.code}
            required
            disabled={
              editingType === 'subject'
            }
            onChange={(e) =>
              setSubjectForm({
                ...subjectForm,
                code: e.target.value,
              })
            }
          />

          <input
            placeholder="Subject name"
            value={subjectForm.name}
            required
            onChange={(e) =>
              setSubjectForm({
                ...subjectForm,
                name: e.target.value,
              })
            }
          />

          <select
            value={subjectForm.department}
            required
            onChange={(e) =>
              setSubjectForm({
                ...subjectForm,
                department:
                  e.target.value,
              })
            }
          >
            <option value="">
              Select department
            </option>

            {departments
              .filter(
                (department) =>
                  department.isActive !== false
              )
              .map((department) => (
                <option
                  key={department._id}
                  value={department._id}
                >
                  {department.name}
                </option>
              ))}
          </select>

          <input
            type="number"
            min="0"
            placeholder="Credits"
            value={subjectForm.credits}
            onChange={(e) =>
              setSubjectForm({
                ...subjectForm,
                credits:
                  e.target.value,
              })
            }
          />

          <div className="form-actions">

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {editingType === 'subject'
                ? 'Update Subject'
                : 'Add Subject'}
            </button>

            {editingType === 'subject' && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={cancelEdit}
              >
                Cancel
              </button>
            )}

          </div>

        </form>

        <div className="admin-table">

          <div className="admin-table-header subject-grid">

            <span>
              Subject
            </span>

            <span>
              Code
            </span>

            <span>
              Department
            </span>

            <span>
              Credits
            </span>

            <span>
              Status
            </span>

            <span>
              Actions
            </span>

          </div>

          {subjects.map(
            (subject) => (
              <div
                className="admin-table-row subject-grid"
                key={subject._id}
              >

                <strong>
                  {subject.name}
                </strong>

                <span>
                  {subject.code}
                </span>

                <span>
                  {subject.department?.name ||
                    '—'}
                </span>

                <span>
                  {subject.credits} credits
                </span>

                <span>
                  <StatusBadge
                    active={
                      subject.isActive !== false
                    }
                  />
                </span>

                <div className="admin-actions">

                  <button
                    type="button"
                    className="action-edit"
                    disabled={saving}
                    onClick={() =>
                      startEditSubject(
                        subject
                      )
                    }
                  >
                    ✏️ Edit
                  </button>

                  {subject.isActive !== false ? (
                    <button
                      type="button"
                      className="action-deactivate"
                      disabled={saving}
                      onClick={() =>
                        deactivateSubject(
                          subject._id
                        )
                      }
                    >
                      🔴 Deactivate
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="action-activate"
                      disabled={saving}
                      onClick={() =>
                        activateSubject(
                          subject._id
                        )
                      }
                    >
                      🟢 Activate
                    </button>
                  )}

                </div>

              </div>
            )
          )}

        </div>
      </Card>

      {/* ======================================================
          TEACHING ASSIGNMENTS
          ====================================================== */}

      <Card
        title="Teaching Assignments"
        subtitle={`${assignments.length} assignments`}
      >

        <form
          ref={assignmentFormRef}
          className="admin-form assignment-form"
          onSubmit={saveAssignment}
        >

          <select
            value={assignmentForm.faculty}
            required
            onChange={(e) =>
              setAssignmentForm({
                ...assignmentForm,
                faculty:
                  e.target.value,
              })
            }
          >
            <option value="">
              Select faculty
            </option>

            {faculty
              .filter(
                (person) =>
                  person.isActive !== false
              )
              .map((person) => (
                <option
                  key={person._id}
                  value={person._id}
                >
                  {person.name}
                </option>
              ))}
          </select>

          <select
            value={assignmentForm.subject}
            required
            onChange={(e) =>
              setAssignmentForm({
                ...assignmentForm,
                subject:
                  e.target.value,
              })
            }
          >
            <option value="">
              Select subject
            </option>

            {subjects
              .filter(
                (subject) =>
                  subject.isActive !== false
              )
              .map((subject) => (
                <option
                  key={subject._id}
                  value={subject._id}
                >
                  {subject.name}
                </option>
              ))}
          </select>

          <select
            value={assignmentForm.department}
            required
            onChange={(e) =>
              setAssignmentForm({
                ...assignmentForm,
                department:
                  e.target.value,
              })
            }
          >
            <option value="">
              Select department
            </option>

            {departments
              .filter(
                (department) =>
                  department.isActive !== false
              )
              .map((department) => (
                <option
                  key={department._id}
                  value={department._id}
                >
                  {department.name}
                </option>
              ))}
          </select>

          <input
            type="number"
            min="1"
            max="12"
            placeholder="Semester"
            value={assignmentForm.semester}
            required
            onChange={(e) =>
              setAssignmentForm({
                ...assignmentForm,
                semester:
                  e.target.value,
              })
            }
          />

          <input
            placeholder="Section"
            value={assignmentForm.section}
            onChange={(e) =>
              setAssignmentForm({
                ...assignmentForm,
                section:
                  e.target.value,
              })
            }
          />

          <input
            placeholder="Academic Year e.g. 2026-27"
            value={
              assignmentForm.academicYear
            }
            required
            onChange={(e) =>
              setAssignmentForm({
                ...assignmentForm,
                academicYear:
                  e.target.value,
              })
            }
          />

          <div className="form-actions">

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {editingType === 'assignment'
                ? 'Update Assignment'
                : 'Add Assignment'}
            </button>

            {editingType === 'assignment' && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={cancelEdit}
              >
                Cancel
              </button>
            )}

          </div>

        </form>

        <div className="admin-table">

          <div className="admin-table-header assignment-grid">

            <span>
              Faculty
            </span>

            <span>
              Subject
            </span>

            <span>
              Semester
            </span>

            <span>
              Section
            </span>

            <span>
              Academic Year
            </span>

            <span>
              Status
            </span>

            <span>
              Actions
            </span>

          </div>

          {assignments.map(
            (assignment) => (
              <div
                className="admin-table-row assignment-grid"
                key={assignment._id}
              >

                <strong>
                  {assignment.faculty?.name ||
                    'Faculty'}
                </strong>

                <span>
                  {assignment.subject?.name ||
                    'Subject'}
                </span>

                <span>
                  Sem {assignment.semester}
                </span>

                <span>
                  {assignment.section ||
                    '—'}
                </span>

                <span>
                  {assignment.academicYear}
                </span>

                <span>
                  <StatusBadge
                    active={
                      assignment.isActive !== false
                    }
                  />
                </span>

                <div className="admin-actions">

                  <button
                    type="button"
                    className="action-edit"
                    disabled={saving}
                    onClick={() =>
                      startEditAssignment(
                        assignment
                      )
                    }
                  >
                    ✏️ Edit
                  </button>

                  {assignment.isActive !== false ? (
                    <button
                      type="button"
                      className="action-deactivate"
                      disabled={saving}
                      onClick={() =>
                        deactivateAssignment(
                          assignment._id
                        )
                      }
                    >
                      🔴 Deactivate
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="action-activate"
                      disabled={saving}
                      onClick={() =>
                        activateAssignment(
                          assignment._id
                        )
                      }
                    >
                      🟢 Activate
                    </button>
                  )}

                </div>

              </div>
            )
          )}

        </div>
      </Card>

    </div>
  )
}