package com.cianos88.embersteps;

import android.content.Context;
import android.content.SharedPreferences;
import org.json.JSONException;
import org.json.JSONObject;

final class StepStore {
    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences("sanctuary", Context.MODE_PRIVATE);
    }

    static synchronized String read(Context context) {
        return prefs(context).getString("state", "{\"days\":{}}");
    }

    static synchronized String add(Context context, String day, int amount) {
        if (day == null || !day.matches("\\d{4}-\\d{2}-\\d{2}") || amount < 1 || amount > 100_000) {
            return read(context);
        }
        try {
            JSONObject state = new JSONObject(read(context));
            JSONObject days = state.getJSONObject("days");
            long count = Math.min(9_007_199_254_740_991L, days.optLong(day) + amount);
            days.put(day, count);
            String raw = state.toString();
            prefs(context).edit().putString("state", raw).apply();
            return raw;
        } catch (JSONException exception) {
            return read(context);
        }
    }

    private StepStore() {}
}
