// 앱 이름·제작자 — 이름을 바꾸려면 이 파일만 고치면 됩니다.
export const APP = {
  name: 'AD',
  sub: 'Admin Desk',
  tagline: '교육행정 업무 데스크 · 행정직·관리직용',
  version: '1.0',
  credit: 'Made by SmartVibe',
  maker: 'SmartVibe',
  insta: '@smartvibe_edu',
  instaUrl: 'https://www.instagram.com/smartvibe_edu/'
}
// GitHub 저장소(도우미 exe 내려받기용). github.io 에서 열면 주소에서 알아냅니다.
export const REPO = (() => {
  if (/\.github\.io$/.test(location.hostname)) {
    const seg = location.pathname.split('/').filter(Boolean)[0]
    if (seg) return location.hostname.split('.')[0] + '/' + seg
  }
  return 'heatlove-1/admin-desk'
})()
export const HELPER_EXE_URL = 'https://github.com/' + REPO + '/releases/latest/download/AD-Hangul-Helper.exe'
export const IS_DEMO = new URLSearchParams(location.search).has('demo')
export const fullName = () => APP.name + ' · ' + APP.sub
// 비서 이름 (데스크앱과 같게)
export const AVATAR_NAMES = { m: '바이브', f: '비비' }
