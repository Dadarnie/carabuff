// M4 muscle highlight (same idea as Demo3D.jsx): vertex colour r = main muscle weight, g = helper weight,
// tinted red and blinking with _Pulse. Lives in Resources so it is included in builds.
Shader "Carabuff/DemoHighlight"
{
    Properties { _Color ("Color", Color) = (1,1,1,1) _MainTex ("Albedo", 2D) = "white" {} _Pulse ("Pulse", Range(0,1)) = 1 }
    SubShader
    {
        Tags { "RenderType"="Opaque" }
        CGPROGRAM
        #pragma surface surf Standard fullforwardshadows
        #pragma target 3.0
        sampler2D _MainTex; fixed4 _Color; float _Pulse;
        struct Input { float2 uv_MainTex; float4 color : COLOR; };
        void surf (Input IN, inout SurfaceOutputStandard o)
        {
            fixed3 c = tex2D(_MainTex, IN.uv_MainTex).rgb * _Color.rgb;
            float main = smoothstep(0.3, 0.8, IN.color.r), helper = smoothstep(0.3, 0.8, IN.color.g) * (1 - main);
            c = lerp(c, fixed3(0.9, 0.22, 0.17), main * _Pulse);
            c = lerp(c, fixed3(0.96, 0.64, 0.61), helper * _Pulse);
            o.Albedo = c; o.Metallic = 0; o.Smoothness = 0.3; o.Alpha = 1;
        }
        ENDCG
    }
    FallBack "Diffuse"
}
