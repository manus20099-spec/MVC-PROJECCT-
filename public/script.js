const message = document.getElementById('message')
const userList = document.getElementById('userList')
const aboutForm = document.getElementById('aboutForm')
const pageLabel = document.getElementById('pageNo')
const prevBtn = document.getElementById('prevBtn')
const nextBtn = document.getElementById('nextBtn')
const limit = 5
let page = 1
let editUsername = ''

function showMessage(text, isError = false) {
  message.textContent = text
  message.classList.toggle('error', isError)
  message.hidden = !text
}

async function requestJson(url, options) {
  let response
  try {
    response = await fetch(url, options)
  } catch {
    throw new Error('Could not reach the app. Check that the server is running.')
  }
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || 'The request could not be completed.')
  return data
}

function setBusy(form, busy) {
  const button = form.querySelector('button[type="submit"]')
  if (button) button.disabled = busy
}

async function submitAuth(form, endpoint, makeBody, onSuccess) {
  showMessage('')
  setBusy(form, true)
  try {
    const data = await requestJson(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(makeBody()),
    })
    showMessage(data.message || 'Done.')
    onSuccess(data)
  } catch (error) {
    showMessage(error.message, true)
  } finally {
    setBusy(form, false)
  }
}

document.getElementById('signupForm').addEventListener('submit', (event) => {
  event.preventDefault()
  const form = event.currentTarget
  submitAuth(form, '/api/auth/signup', () => ({
    username: document.getElementById('signupUsername').value.trim(),
    email: document.getElementById('signupEmail').value.trim(),
    password: document.getElementById('signupPassword').value,
  }), () => {
    form.reset()
    loadUsers()
  })
})

document.getElementById('loginForm').addEventListener('submit', (event) => {
  event.preventDefault()
  const form = event.currentTarget
  submitAuth(form, '/api/auth/login', () => ({
    email: document.getElementById('loginEmail').value.trim(),
    password: document.getElementById('loginPassword').value,
  }), (data) => {
    if (data.token) localStorage.setItem('token', data.token)
    document.getElementById('loginInfo').textContent = `Signed in as ${data.data?.email || 'your account'}.`
    form.reset()
  })
})

async function loadUsers() {
  userList.replaceChildren()
  const loadingRow = userList.insertRow()
  const loadingCell = loadingRow.insertCell()
  loadingCell.colSpan = 4
  loadingCell.className = 'empty-state'
  loadingCell.textContent = 'Loading members…'
  prevBtn.disabled = true
  nextBtn.disabled = true
  pageLabel.textContent = `Page ${page}`

  try {
    const result = await requestJson(`/api/users?page=${page}&limit=${limit}`)
    const users = Array.isArray(result.data) ? result.data : []
    userList.replaceChildren()
    document.getElementById('memberCount').textContent = `${users.length} ${users.length === 1 ? 'member' : 'members'} on this page`

    if (users.length === 0) {
      const row = userList.insertRow()
      const cell = row.insertCell()
      cell.colSpan = 4
      cell.className = 'empty-state'
      cell.textContent = page === 1 ? 'No members yet. Create the first account above.' : 'No more members on this page.'
      if (page > 1) page -= 1
      pageLabel.textContent = `Page ${page}`
      prevBtn.disabled = page === 1
      return
    }

    for (const user of users) {
      const row = userList.insertRow()
      row.insertCell().textContent = user.username || 'Member'
      row.insertCell().textContent = user.email || ''
      row.insertCell().textContent = user.about || '—'
      const actionCell = row.insertCell()
      const editButton = document.createElement('button')
      editButton.type = 'button'
      editButton.className = 'text-button'
      editButton.textContent = 'Edit about'
      editButton.disabled = !user.username
      editButton.addEventListener('click', () => {
        editUsername = user.username
        document.getElementById('aboutUser').textContent = user.username
        document.getElementById('aboutText').value = user.about || ''
        aboutForm.hidden = false
        aboutForm.scrollIntoView({ behavior: 'smooth', block: 'center' })
      })
      actionCell.append(editButton)
    }

    prevBtn.disabled = page === 1
    nextBtn.disabled = users.length < limit
  } catch (error) {
    userList.replaceChildren()
    const row = userList.insertRow()
    const cell = row.insertCell()
    cell.colSpan = 4
    cell.className = 'empty-state'
    cell.textContent = error.message
    document.getElementById('memberCount').textContent = 'Unavailable'
    showMessage(error.message, true)
  }
}

prevBtn.addEventListener('click', () => {
  if (page > 1) {
    page -= 1
    loadUsers()
  }
})

nextBtn.addEventListener('click', () => {
  page += 1
  loadUsers()
})

document.getElementById('cancelEdit').addEventListener('click', () => {
  aboutForm.hidden = true
  editUsername = ''
})

aboutForm.addEventListener('submit', async (event) => {
  event.preventDefault()
  if (!editUsername) return
  const button = aboutForm.querySelector('button[type="submit"]')
  button.disabled = true
  try {
    const result = await requestJson(`/api/users/${encodeURIComponent(editUsername)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ about: document.getElementById('aboutText').value.trim() }),
    })
    showMessage(result.message || 'Profile updated.')
    aboutForm.hidden = true
    editUsername = ''
    await loadUsers()
  } catch (error) {
    showMessage(error.message, true)
  } finally {
    button.disabled = false
  }
})

loadUsers()
