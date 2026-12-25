import { expect, test } from '@playwright/test'

const recipientId = '64b000000000000000000001'
const followRequestId = '64b000000000000000000002'

async function mockSocialApi(page, { incomingRequest = false } = {}) {
  let followStatus = null
  let pendingRequests = incomingRequest
    ? [{ _id: followRequestId, follower: { _id: recipientId, username: 'newfriend', bio: 'Hello there' } }]
    : []
  let messages = []

  await page.route('**/api/v1/**', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const path = url.pathname.replace('/api/v1', '')
    let data = {}
    let status = 200

    if (path === '/auth/get-me') {
      data = { user: { _id: '64b000000000000000000000', username: 'currentuser' } }
    } else if (path === '/notifications') {
      data = { notifications: [] }
    } else if (path === '/search/recent') {
      data = { recentSearches: [] }
    } else if (path === '/search/users') {
      data = {
        users: [{
          _id: recipientId,
          username: 'newfriend',
          bio: 'Hello there',
          followStatus,
        }],
      }
    } else if (path === '/search/posts') {
      data = { posts: [] }
    } else if (path === '/users/follow/requests') {
      data = { requests: pendingRequests }
    } else if (path === `/users/follow/${recipientId}` && request.method() === 'POST') {
      followStatus = 'pending'
      status = 201
      data = { follow: { status: followStatus } }
    } else if (path === `/users/unfollow/${recipientId}` && request.method() === 'POST') {
      followStatus = null
      data = { removed: true }
    } else if (path === `/users/follow/accept/${followRequestId}` && request.method() === 'PATCH') {
      pendingRequests = []
      data = { follow: { status: 'accepted' } }
    } else if (path === `/messages/${recipientId}` && request.method() === 'GET') {
      data = { messages }
    } else if (path === '/messages' && request.method() === 'GET') {
      data = { dialogs: [] }
    } else if (path === '/messages' && request.method() === 'POST') {
      const body = request.postDataJSON()
      messages = [{ _id: '64b000000000000000000003', content: body.content }]
      status = 201
      data = { message: messages[0] }
    }

    await route.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify({ success: true, data }),
    })
  })
}

test('can follow a search result and start a chat from Explore', async ({ page }) => {
  await mockSocialApi(page)
  await page.goto('/search')

  await page.getByLabel('Search people and posts').fill('newfriend')
  await page.getByRole('button', { name: 'Search' }).click()
  await expect(page.getByRole('heading', { name: '@newfriend' })).toBeVisible()

  await page.getByRole('button', { name: 'Follow', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Requested · Cancel' })).toBeVisible()

  await page.getByRole('button', { name: 'Message', exact: true }).click()
  await expect(page).toHaveURL(new RegExp(`/messages\\?recipient=${recipientId}$`))
  await page.getByLabel('Write a message').fill('Hi from Specter')
  await page.getByRole('button', { name: 'Send' }).click()
  await expect(page.getByText('Hi from Specter')).toBeVisible()
})

test('can accept an incoming follow request from Explore', async ({ page }) => {
  await mockSocialApi(page, { incomingRequest: true })
  await page.goto('/search')

  await expect(page.getByText('@newfriend')).toBeVisible()
  await page.getByRole('button', { name: 'Accept' }).click()
  await expect(page.getByText('No pending follow requests.')).toBeVisible()
})
