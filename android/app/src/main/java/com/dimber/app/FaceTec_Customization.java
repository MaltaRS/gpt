package com.dimber.app;

import android.graphics.Color;
import com.facetec.sdk.FaceTecCancelButtonCustomization;
import com.facetec.sdk.FaceTecCustomization;
import com.facetec.sdk.FaceTecSecurityWatermarkImage;

public class FaceTec_Customization {

    public static FaceTecCustomization retrieveConfigurationWizardCustomization() {

        // --- Cores do app de exemplo FaceTec ---
        int outerBackgroundColor = Color.parseColor("#ffffff");
        int frameColor = Color.parseColor("#ffffff");
        int borderColor = Color.parseColor("#ffffff");
        int ovalColor = Color.parseColor("#00a8ff");
        int dualSpinnerColor = Color.parseColor("#00a8ff");
        int textColor = Color.parseColor("#00a8ff");
        int buttonAndFeedbackBarColor = Color.parseColor("#00a8ff");
        int buttonAndFeedbackBarTextColor = Color.parseColor("#ffffff");
        int buttonColorHighlight = Color.parseColor("#91deff");
        int buttonColorDisabled = Color.parseColor("#e5f7ff");

        // --- Raio dos cantos ---
        int frameCornerRadius = 20;
        
        // Inicia a customização padrão
        FaceTecCustomization defaultCustomization = new FaceTecCustomization();

        int yourAppLogoImage = R.drawable.dimber_logo;
        // --- Customização dos Frames e Fundo ---
        defaultCustomization.getFrameCustomization().cornerRadius = frameCornerRadius;
        defaultCustomization.getFrameCustomization().backgroundColor = frameColor;
        defaultCustomization.getFrameCustomization().borderColor = borderColor;

        // --- Customização do Overlay (área externa ao frame) ---
        defaultCustomization.getOverlayCustomization().backgroundColor = outerBackgroundColor;
        defaultCustomization.getOverlayCustomization().brandingImage = yourAppLogoImage;

        // --- Customização das Telas de Orientação ---
        defaultCustomization.getGuidanceCustomization().backgroundColors = frameColor;
        defaultCustomization.getGuidanceCustomization().foregroundColor = textColor;
        defaultCustomization.getGuidanceCustomization().buttonBackgroundNormalColor = buttonAndFeedbackBarColor;
        defaultCustomization.getGuidanceCustomization().buttonBackgroundDisabledColor = buttonColorDisabled;
        defaultCustomization.getGuidanceCustomization().buttonBackgroundHighlightColor = buttonColorHighlight;
        defaultCustomization.getGuidanceCustomization().buttonTextNormalColor = buttonAndFeedbackBarTextColor;
        defaultCustomization.getGuidanceCustomization().buttonTextDisabledColor = buttonAndFeedbackBarTextColor;
        defaultCustomization.getGuidanceCustomization().buttonTextHighlightColor = buttonAndFeedbackBarTextColor;
        defaultCustomization.getGuidanceCustomization().retryScreenImageBorderColor = borderColor;
        defaultCustomization.getGuidanceCustomization().retryScreenOvalStrokeColor = borderColor;

        // --- Customização do Oval ---
        defaultCustomization.getOvalCustomization().strokeColor = ovalColor;
        defaultCustomization.getOvalCustomization().progressColor1 = dualSpinnerColor;
        defaultCustomization.getOvalCustomization().progressColor2 = dualSpinnerColor;

        // --- Customização do Feedback (barra de texto) ---
        defaultCustomization.getFeedbackCustomization().backgroundColors = buttonAndFeedbackBarColor;
        defaultCustomization.getFeedbackCustomization().textColor = buttonAndFeedbackBarTextColor;

        // --- Customização do Botão de Cancelar ---
        // defaultCustomization.getCancelButtonCustomization().customImage = R.drawable.facetec_cancel;
        defaultCustomization.getCancelButtonCustomization().setLocation(FaceTecCancelButtonCustomization.ButtonLocation.TOP_LEFT);

        // --- Customização da Tela de Resultado ---
        defaultCustomization.getResultScreenCustomization().backgroundColors = frameColor;
        defaultCustomization.getResultScreenCustomization().foregroundColor = textColor;
        defaultCustomization.getResultScreenCustomization().activityIndicatorColor = buttonAndFeedbackBarColor;
        defaultCustomization.getResultScreenCustomization().resultAnimationBackgroundColor = buttonAndFeedbackBarColor;
        defaultCustomization.getResultScreenCustomization().resultAnimationForegroundColor = buttonAndFeedbackBarTextColor;
        defaultCustomization.getResultScreenCustomization().uploadProgressFillColor = buttonAndFeedbackBarColor;

        // --- Marca d'água de Segurança ---
        defaultCustomization.securityWatermarkImage = FaceTecSecurityWatermarkImage.FACETEC;

        return defaultCustomization;
    }

    public static FaceTecCustomization currentCustomization = retrieveConfigurationWizardCustomization();
} 