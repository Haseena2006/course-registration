import { useEffect, useState } from 'react'
import { useAuth } from '../../context/authContext'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import { TextAreaField, TextField } from '../../components/ui/Field'

function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('')
}

export default function StudentProfile() {
  const { user, updateProfile } = useAuth()
  const [values, setValues] = useState({ fullName: '', phoneNumber: '', profileImageUrl: '', bio: '', learningInterests: '' })
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setValues({
      fullName: user.fullName || '', phoneNumber: user.phoneNumber || '',
      profileImageUrl: user.profileImageUrl || '', bio: user.bio || '',
      learningInterests: user.learningInterests || '',
    })
  }, [user])

  function bind(field) {
    return { value: values[field], onChange: (event) => setValues((current) => ({ ...current, [field]: event.target.value })) }
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setSaving(true)
    try {
      await updateProfile(values)
      setNotice('Your profile has been updated.')
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="card profile-card" aria-label="Student profile">
      <div className="profile-head">
        {user.profileImageUrl
          ? <img className="avatar-lg profile-image" src={user.profileImageUrl} alt="" />
          : <span className="avatar-lg" aria-hidden="true">{initials(user.fullName)}</span>}
        <div><h2 className="section-title">{user.fullName}</h2><span className="tag">Student</span></div>
      </div>
      <form className="profile-form" onSubmit={submit}>
        <Alert type="success" onClose={() => setNotice('')}>{notice}</Alert>
        <Alert type="error" onClose={() => setError('')}>{error}</Alert>
        <TextField label="Full name" maxLength={100} required {...bind('fullName')} />
        <TextField label="Email address" value={user.email} disabled hint="Email changes are disabled to protect your account." />
        <TextField label="Phone number" type="tel" maxLength={30} {...bind('phoneNumber')} />
        <TextField label="Profile image URL" type="url" maxLength={500} {...bind('profileImageUrl')} />
        <TextAreaField label="Bio" rows={3} maxLength={2000} {...bind('bio')} />
        <TextAreaField label="Learning interests" rows={2} maxLength={1000} hint="Separate interests with commas." {...bind('learningInterests')} />
        <div className="form-actions"><Button type="submit" loading={saving}>Save profile</Button></div>
      </form>
    </section>
  )
}
