package com.anonymous.mobile

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.provider.Telephony
import android.util.Log
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.WritableMap
import com.facebook.react.modules.core.DeviceEventManagerModule
import java.util.regex.Pattern

class SmsReceiver(private val reactContext: ReactApplicationContext) : BroadcastReceiver() {

    private val pattern1 = Pattern.compile("Rs\\s*([\\d,\\.]+)\\s*debited.*to\\s+(?:VPA\\s+)?([A-Za-z0-9@\\.\\-]+)", Pattern.CASE_INSENSITIVE)
    private val pattern2 = Pattern.compile("debited\\s*(?:Rs\\.?|INR)\\s*([\\d,\\.]+).*to\\s+([A-Za-z0-9@\\.\\-]+)", Pattern.CASE_INSENSITIVE)

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Telephony.Sms.Intents.SMS_RECEIVED_ACTION) {
            val messages = Telephony.Sms.Intents.getMessagesFromIntent(intent)
            for (sms in messages) {
                val messageBody = sms.messageBody
                Log.d("SmsReceiver", "Received SMS: $messageBody")
                processMessage(messageBody)
            }
        }
    }

    private fun processMessage(message: String) {
        var amount: String? = null
        var merchant: String? = null

        val matcher1 = pattern1.matcher(message)
        if (matcher1.find()) {
            amount = matcher1.group(1)?.replace(",", "")
            merchant = matcher1.group(2)
        } else {
            val matcher2 = pattern2.matcher(message)
            if (matcher2.find()) {
                amount = matcher2.group(1)?.replace(",", "")
                merchant = matcher2.group(2)
            }
        }

        if (amount != null) {
            val amountParsed = amount.toDoubleOrNull() ?: return
            
            val params: WritableMap = Arguments.createMap()
            params.putDouble("amount", amountParsed)
            params.putString("type", "DEBIT")
            params.putString("merchant", merchant ?: "Unknown")
            params.putDouble("timestamp", System.currentTimeMillis().toDouble())

            sendEvent(reactContext, "onTransactionDetected", params)
        }
    }

    private fun sendEvent(reactContext: ReactApplicationContext, eventName: String, params: WritableMap) {
        if (reactContext.hasActiveCatalystInstance()) {
            reactContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                .emit(eventName, params)
        }
    }
}
