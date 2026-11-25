/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（Lennox-Gastaut 综合征 · 小安宝 LgsPal · 罕见病 #44）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（lgs-main）。
 * `API_PREFIX` 必须为包名 slug（lgs-workbench）子串，保证路由同源不碰撞。
 */
export const PLUGIN_ID = 'lgs-main'
export const PACKAGE_NAME = '@xyb-community/lgs-workbench'
export const API_PREFIX = 'lgs'
export const HOME_DIR = 'lgs'
export const DB_FILE = 'lgs_workbench.sqlite'
export const UI_ENTRY = 'index.html'
export const DEV_PORT = 7844
