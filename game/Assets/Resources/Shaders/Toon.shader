// Cartoon look for the gym world: 3-band cel lighting with warm shadows, soft rim light,
// received shadows, and an inverted-hull dark outline (like hand-drawn mobile builders).
Shader "Carabuff/Toon"
{
    Properties
    {
        _Color ("Color", Color) = (1,1,1,1)
        _MainTex ("Texture", 2D) = "white" {}
        _ShadowTint ("Shadow tint", Color) = (0.72,0.64,0.76,1)
        _OutlineColor ("Outline", Color) = (0.16,0.11,0.09,1)
        _Outline ("Outline width", Float) = 0.025
    }
    SubShader
    {
        Tags { "RenderType"="Opaque" "Queue"="Geometry" }
        Pass
        {
            Tags { "LightMode"="ForwardBase" }
            CGPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile_fwdbase
            #include "UnityCG.cginc"
            #include "Lighting.cginc"
            #include "AutoLight.cginc"
            sampler2D _MainTex; float4 _MainTex_ST; fixed4 _Color, _ShadowTint;
            struct v2f { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; float3 n : TEXCOORD1; float3 wp : TEXCOORD2; SHADOW_COORDS(3) };
            v2f vert (appdata_base v)
            {
                v2f o; o.pos = UnityObjectToClipPos(v.vertex); o.uv = TRANSFORM_TEX(v.texcoord, _MainTex);
                o.n = UnityObjectToWorldNormal(v.normal); o.wp = mul(unity_ObjectToWorld, v.vertex).xyz; TRANSFER_SHADOW(o); return o;
            }
            fixed4 frag (v2f i) : SV_Target
            {
                fixed4 albedo = tex2D(_MainTex, i.uv) * _Color;
                float3 n = normalize(i.n); float ndl = dot(n, normalize(_WorldSpaceLightPos0.xyz));
                float sh = SHADOW_ATTENUATION(i);
                float l = saturate(ndl) * sh;
                float band = l > 0.55 ? 1.0 : (l > 0.12 ? 0.78 : 0.0); // lit / half / shadow
                fixed3 shadowCol = albedo.rgb * _ShadowTint.rgb;
                fixed3 col = lerp(shadowCol, albedo.rgb * _LightColor0.rgb, band);
                float3 v = normalize(_WorldSpaceCameraPos - i.wp);
                float rim = pow(1 - saturate(dot(v, n)), 4) * 0.25 * saturate(ndl + 0.3);
                return fixed4(col + rim, 1);
            }
            ENDCG
        }
        Pass
        {
            Name "OUTLINE"
            Cull Front
            CGPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #include "UnityCG.cginc"
            float _Outline; fixed4 _OutlineColor;
            float4 vert (appdata_base v) : SV_POSITION
            {
                float3 wp = mul(unity_ObjectToWorld, v.vertex).xyz;
                float3 wn = normalize(UnityObjectToWorldNormal(v.normal));
                return UnityWorldToClipPos(wp + wn * _Outline);
            }
            fixed4 frag () : SV_Target { return _OutlineColor; }
            ENDCG
        }
    }
    Fallback "VertexLit"
}
