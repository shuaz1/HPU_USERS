package cn.hpu.suishouce

import android.content.Context
import org.json.JSONObject

/**
 * 小部件用的今日课表快照。
 * 快照由原型算好后经桥推过来，原生只负责存和画，不在这一层判断周次、节次或作息。
 */
object TimetableStore {
    private const val PREF = "timetable_widget"
    private const val KEY = "snapshot"

    fun save(ctx: Context, json: String): Boolean {
        if (json.isBlank()) return false
        return try {
            JSONObject(json)   // 只接受合法 JSON，脏数据不落盘
            ctx.getSharedPreferences(PREF, Context.MODE_PRIVATE)
                .edit().putString(KEY, json).apply()
            true
        } catch (e: Exception) {
            false
        }
    }

    fun load(ctx: Context): JSONObject? {
        val raw = ctx.getSharedPreferences(PREF, Context.MODE_PRIVATE).getString(KEY, null) ?: return null
        return try { JSONObject(raw) } catch (e: Exception) { null }
    }
}
