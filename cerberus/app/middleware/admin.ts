export default defineNuxtRouteMiddleware(async (to) => {
  const { loggedIn } = useUserSession()
  if (!loggedIn.value) {
    return navigateTo(`/admin/login?next=${encodeURIComponent(to.fullPath)}`)
  }
})
