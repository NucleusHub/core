import { ref, computed } from 'vue'
import { startAppearance } from './useAppearance.js'

const THEME_KEY = 'nucleus-theme'

function getCookie(name) {
  const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'))
  return m ? decodeURIComponent(m[1]) : null
}

function setCookie(name, value) {
  document.cookie = name + '=' + encodeURIComponent(value) + '; path=/; max-age=31536000; SameSite=Lax'
}

const sysDark = ref(window.matchMedia('(prefers-color-scheme: dark)').matches)
const theme = ref(getCookie(THEME_KEY) || 'system')

const isDark = computed(() =>
  theme.value === 'dark' || (theme.value === 'system' && sysDark.value)
)

function applyDarkClass() {
  document.documentElement.classList.toggle('dark', isDark.value)
}

applyDarkClass()

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  sysDark.value = e.matches
  if (theme.value === 'system') applyDarkClass()
})

function setTheme(val) {
  theme.value = val
  setCookie(THEME_KEY, val)
  applyDarkClass()
}

function setDefaultTheme(val) {
  if (getCookie(THEME_KEY) || theme.value === val) return
  theme.value = val
  applyDarkClass()
}

startAppearance({ theme: { fallback: setDefaultTheme, reset: setTheme } })

export const THEMES = [
  { key: 'light', icon: 'M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0z' },
  { key: 'system', icon: 'M9 17.25v1.007a3 3 0 0 1-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0 1 15 18.257V17.25m6-12V15a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 15V5.25m18 0A2.25 2.25 0 0 0 18.75 3H5.25A2.25 2.25 0 0 0 3 5.25m18 0H3' },
  { key: 'dark', icon: 'M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998z' },
]

export function useTheme() {
  return { theme, isDark, setTheme }
}
