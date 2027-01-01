package br.com.croacxpress.jogo;

import android.content.pm.ActivityInfo;
import android.os.Build;
import android.os.Bundle;
import com.google.androidbrowserhelper.trusted.LauncherActivity;

/** A abertura já nasce deitada. O Android 8.0 fecha qualquer app que peça isso numa janela transparente: nele, quem deita é o Chrome, logo em seguida. */
public class Abertura extends LauncherActivity {
    @Override
    protected void onCreate(Bundle guardado) {
        if (Build.VERSION.SDK_INT != Build.VERSION_CODES.O) setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
        super.onCreate(guardado);
    }
}
