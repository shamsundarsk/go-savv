package com.anonymous.mobile

import android.content.IntentFilter
import android.provider.Telephony
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class TransactionModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    private val smsReceiver = SmsReceiver(reactContext)

    override fun getName(): String {
        return "TransactionModule"
    }

    override fun initialize() {
        super.initialize()
        val filter = IntentFilter(Telephony.Sms.Intents.SMS_RECEIVED_ACTION)
        reactApplicationContext.registerReceiver(smsReceiver, filter)
    }

    override fun onCatalystInstanceDestroy() {
        super.onCatalystInstanceDestroy()
        try {
            reactApplicationContext.unregisterReceiver(smsReceiver)
        } catch (e: IllegalArgumentException) {
            // Receiver was not registered
        }
    }

    @ReactMethod
    fun getTransactions(promise: Promise) {
        // Here you would normally query the Android SMS content provider for past messages
        // if READ_SMS permission is granted. For now, we return an empty array and rely on
        // real-time events via the receiver.
        val emptyArray = com.facebook.react.bridge.Arguments.createArray()
        promise.resolve(emptyArray)
    }
    
    // Required for rn built in EventEmitter Calls.
    @ReactMethod
    fun addListener(eventName: String?) {}

    @ReactMethod
    fun removeListeners(count: Int?) {}
}
