// Soft Pixar-style Kara for the exercise demo: Unity's Standard (PBR) lighting, no outline.
//   _MainTex  the baked body colours (UV0: soft ambient occlusion, horn gradient)
//   _FaceTex  the painted face on UV1 (eyes, brows, nostrils, mouth); its alpha layers the features over the skin.
//             Leave it unset (transparent) on every material except the face.
Shader "Carabuff/KaraPBR"
{
    Properties
    {
        _Color ("Color", Color) = (1, 1, 1, 1)
        _MainTex ("Albedo (UV0)", 2D) = "white" {}
        _FaceTex ("Painted face (UV1, alpha = features)", 2D) = "black" {}
        _FaceOn ("Use the painted face", Float) = 0
        _Glossiness ("Smoothness", Range(0, 1)) = 0.42
        _Sheen ("Soft edge light (fur sheen)", Range(0, 1)) = 0.18
    }
    SubShader
    {
        Tags { "RenderType" = "Opaque" }
        CGPROGRAM
        #pragma surface surf Standard fullforwardshadows
        #pragma target 3.0
        sampler2D _MainTex, _FaceTex; fixed4 _Color; half _Glossiness, _FaceOn, _Sheen;
        struct Input { float2 uv_MainTex; float2 uv2_FaceTex; float3 viewDir; };
        void surf (Input IN, inout SurfaceOutputStandard o)
        {
            fixed3 c = tex2D(_MainTex, IN.uv_MainTex).rgb * _Color.rgb;
            if (_FaceOn > 0.5) { fixed4 f = tex2D(_FaceTex, IN.uv2_FaceTex); c = lerp(c, f.rgb, f.a); }
            o.Albedo = c; o.Metallic = 0; o.Smoothness = _Glossiness;
            half rim = pow(1 - saturate(dot(normalize(IN.viewDir), o.Normal)), 3);   // soft velvety edge, like the reference's fur
            o.Emission = c * rim * _Sheen;
        }
        ENDCG
    }
    FallBack "Diffuse"
}
