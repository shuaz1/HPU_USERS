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
 * 行排版对齐首页「我的课表」：竖线时间轴 + 圆点、起止时间双行、课名 + 教室·教师副标题、正在上标签。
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
        private val DOTS = intArrayOf(R.id.wDot1, R.id.wDot2, R.id.wDot3, R.id.wDot4, R.id.wDot5)
        private val TIMES = intArrayOf(R.id.wTime1, R.id.wTime2, R.id.wTime3, R.id.wTime4, R.id.wTime5)
        private val ENDS = intArrayOf(R.id.wEnd1, R.id.wEnd2, R.id.wEnd3, R.id.wEnd4, R.id.wEnd5)
        private val NAMES = intArrayOf(R.id.wName1, R.id.wName2, R.id.wName3, R.id.wName4, R.id.wName5)
        private val SUBS = intArrayOf(R.id.wSub1, R.id.wSub2, R.id.wSub3, R.id.wSub4, R.id.wSub5)
        private val TAGS = intArrayOf(R.id.wTag1, R.id.wTag2, R.id.wTag3, R.id.wTag4, R.id.wTag5)

        private const val C_TEXT = 0xFFE8F1F5.toInt()
        private const val C_NOW = 0xFF7FE7C8.toInt()
        private const val C_LAB = 0xFFFF8A8A.toInt()
        private const val C_MINT = 0xFFA8C9B8.toInt()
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
                        val now = it.optBoolean("now")
                        val lab = it.optBoolean("lab")
                        val sub = it.optString("sub", "")

                        v.setViewVisibility(ROWS[i], View.VISIBLE)
                        v.setTextViewText(TIMES[i], it.optString("t"))
                        v.setTextViewText(ENDS[i], it.optString("e"))
                        v.setTextViewText(NAMES[i], it.optString("n"))
                        v.setTextViewText(SUBS[i], sub)
                        v.setViewVisibility(SUBS[i], if (sub.isNotEmpty()) View.VISIBLE else View.GONE)
                        v.setViewVisibility(TAGS[i], if (now) View.VISIBLE else View.GONE)

                        val rowBg = when {
                            now -> R.drawable.w_row_now
                            lab -> R.drawable.w_row_lab
                            else -> R.drawable.w_row_normal
                        }
                        v.setInt(ROWS[i], "setBackgroundResource", rowBg)
                        v.setInt(
                            DOTS[i],
                            "setBackgroundResource",
                            if (now) R.drawable.w_dot_now else R.drawable.w_dot_normal
                        )

                        v.setTextColor(TIMES[i], when {
                            lab -> C_LAB
                            now -> C_NOW
                            else -> C_MINT
                        })
                        v.setTextColor(NAMES[i], C_TEXT)
                        v.setTextColor(SUBS[i], C_DIM)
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
