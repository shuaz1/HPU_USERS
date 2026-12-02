package cn.hpu.suishouce

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Build
import android.view.View
import android.widget.RemoteViews
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * 今日课表小部件。
 * 数据只有一个来源：原型推过来的快照（TimetableStore）。这里不解析课表、不算周次，
 * 只把「今天几节课、几点、在哪」填进 RemoteViews；快照过期就提示用户回 App 刷一次。
 */
class TimetableWidget : AppWidgetProvider() {

    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        ids.forEach { render(context, manager, it) }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        when (intent.action) {
            Intent.ACTION_DATE_CHANGED,
            Intent.ACTION_TIME_CHANGED,
            Intent.ACTION_TIMEZONE_CHANGED,
            Intent.ACTION_BOOT_COMPLETED -> refreshAll(context)
        }
    }

    companion object {
        private val ROWS = intArrayOf(R.id.wRow1, R.id.wRow2, R.id.wRow3, R.id.wRow4, R.id.wRow5)
        private val TIMES = intArrayOf(R.id.wTime1, R.id.wTime2, R.id.wTime3, R.id.wTime4, R.id.wTime5)
        private val NAMES = intArrayOf(R.id.wName1, R.id.wName2, R.id.wName3, R.id.wName4, R.id.wName5)
        private val ROOMS = intArrayOf(R.id.wRoom1, R.id.wRoom2, R.id.wRoom3, R.id.wRoom4, R.id.wRoom5)

        private const val C_TEXT = 0xFFE8F1F5.toInt()
        private const val C_NOW = 0xFF7FE7C8.toInt()
        private const val C_LAB = 0xFFFF8A8A.toInt()
        private const val C_DIM = 0xFF93A9B5.toInt()

        fun refreshAll(context: Context) {
            val manager = AppWidgetManager.getInstance(context) ?: return
            val ids = manager.getAppWidgetIds(ComponentName(context, TimetableWidget::class.java))
            ids.forEach { render(context, manager, it) }
        }

        private fun render(context: Context, manager: AppWidgetManager, id: Int) {
            val v = RemoteViews(context.packageName, R.layout.widget_today)
            v.setOnClickPendingIntent(R.id.wRoot, openApp(context))

            val snap = TimetableStore.load(context)
            val today = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
            val fresh = snap != null && snap.optString("dayKey") == today

            // 标题：快照新鲜就用原型给的周次，过期只写日期，避免显示错的周
            v.setTextViewText(R.id.wTitle, if (fresh) snap!!.optString("title", "今日课表") else "今日课表")
            v.setTextViewText(R.id.wSub, if (fresh) snap!!.optString("sub", "") else "")

            var shown = 0
            val status = if (fresh) snap!!.optString("status", "empty") else "stale"
            if (status == "list") {
                val items = snap!!.optJSONArray("items")
                if (items != null) {
                    for (i in 0 until items.length()) {
                        if (i >= ROWS.size) break
                        val it = try { items.getJSONObject(i) } catch (e: Exception) { null } ?: continue
                        shown++
                        v.setViewVisibility(ROWS[i], View.VISIBLE)
                        v.setTextViewText(TIMES[i], it.optString("t"))
                        v.setTextViewText(NAMES[i], it.optString("n"))
                        v.setTextViewText(ROOMS[i], it.optString("r"))
                        val color = when {
                            it.optBoolean("lab") -> C_LAB
                            it.optBoolean("now") -> C_NOW
                            else -> C_TEXT
                        }
                        v.setTextColor(NAMES[i], color)
                    }
                }
            }
            for (i in shown until ROWS.size) v.setViewVisibility(ROWS[i], View.GONE)

            val hint = when (status) {
                "stale" -> "点一下打开 App，更新今日课表"
                "nodata" -> "还没导入课表 · 点开 App 导入"
                "empty" -> "今天没课"
                else -> ""
            }
            if (hint.isNotEmpty()) {
                v.setViewVisibility(R.id.wHint, View.VISIBLE)
                v.setTextViewText(R.id.wHint, hint)
            } else {
                v.setViewVisibility(R.id.wHint, View.GONE)
            }

            val more = if (status == "list") snap!!.optInt("more", 0) else 0
            if (more > 0) {
                v.setViewVisibility(R.id.wMore, View.VISIBLE)
                v.setTextViewText(R.id.wMore, "另有 $more 节")
            } else {
                v.setViewVisibility(R.id.wMore, View.GONE)
            }

            v.setTextColor(R.id.wCount, C_DIM)
            v.setTextViewText(
                R.id.wCount,
                if (status == "list" && shown > 0) "$shown 节" else ""
            )

            manager.updateAppWidget(id, v)
        }

        private fun openApp(context: Context): PendingIntent {
            val i = Intent(context, MainActivity::class.java)
            i.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            val flags = if (Build.VERSION.SDK_INT >= 23) {
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            } else {
                PendingIntent.FLAG_UPDATE_CURRENT
            }
            return PendingIntent.getActivity(context, 0, i, flags)
        }
    }
}
