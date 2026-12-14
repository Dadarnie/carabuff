// Cel-shaded Kara for the exercise demo ("anime fighting game" look): flat colour from a texture, three crisp tone bands
// (shadow core / shadow / lit) with a sharp terminator, and a bold even outline drawn as an inverted hull (the mesh pushed
// out along its normals, back faces only, in a constant width on screen). Built-in render pipeline, fixed light.
//   _MainTex  albedo: the baked body colours (UV0) or the painted face (UV1 when _UseUV1 = 1)
Shader "Carabuff/KaraToon"
{
    Properties
    {
        _Color ("Color", Color) = (1, 1, 1, 1)
        _MainTex ("Albedo", 2D) = "white" {}
        _UseUV1 ("Sample the second UV map (painted face)", Float) = 0
        _Shade ("Shadow tone (multiplies the colour)", Range(0, 1)) = 0.52
        _Core ("Shadow core tone", Range(0, 1)) = 0.36
        _Terminator ("Lit / shadow edge", Range(-1, 1)) = 0.12
        _CoreEdge ("Shadow / core edge", Range(-1, 1)) = -0.45
        _LightDir ("Light direction (world, toward the light)", Vector) = (0.45, 0.75, 0.55, 0)
        _OutlineColor ("Outline colour", Color) = (0, 0, 0, 1)
        _OutlinePx ("Outline width (pixels at 1024)", Float) = 3.0
        _Rim ("Rim colour", Color) = (0.78, 1, 0, 1)
        _RimAmt ("Rim amount", Range(0, 1)) = 0
    }
    SubShader
    {
        Tags { "RenderType" = "Opaque" "Queue" = "Geometry" }

        Pass   // colour
        {
            CGPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #include "UnityCG.cginc"
            sampler2D _MainTex; fixed4 _Color, _Rim; half _Shade, _Core, _Terminator, _CoreEdge, _RimAmt, _UseUV1; float4 _LightDir;
            struct appdata { float4 vertex : POSITION; float3 normal : NORMAL; float2 uv0 : TEXCOORD0; float2 uv1 : TEXCOORD1; };
            struct v2f { float4 pos : SV_POSITION; float3 n : TEXCOORD0; float3 v : TEXCOORD1; float2 uv : TEXCOORD2; };
            v2f vert (appdata i)
            {
                v2f o; o.pos = UnityObjectToClipPos(i.vertex);
                o.n = UnityObjectToWorldNormal(i.normal);
                o.v = normalize(WorldSpaceViewDir(i.vertex));
                o.uv = _UseUV1 > 0.5 ? i.uv1 : i.uv0;
                return o;
            }
            half band(half d, half edge) { half w = max(fwidth(d), 1e-4); return saturate((d - edge) / w + 0.5); }   // crisp, anti-aliased step
            fixed4 frag (v2f i) : SV_Target
            {
                float3 n = normalize(i.n);
                half d = dot(n, normalize(_LightDir.xyz));
                half tone = lerp(lerp(_Core, _Shade, band(d, _CoreEdge)), 1, band(d, _Terminator));
                fixed3 c = _Color.rgb * tex2D(_MainTex, i.uv).rgb * tone;
                half rim = band(1 - saturate(dot(n, normalize(i.v))), 0.78) * _RimAmt;
                return fixed4(lerp(c, _Rim.rgb, rim), 1);
            }
            ENDCG
        }

        Pass   // outline: inverted hull, constant width on screen
        {
            Cull Front
            CGPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #include "UnityCG.cginc"
            fixed4 _OutlineColor; float _OutlinePx;
            struct appdata { float4 vertex : POSITION; float3 normal : NORMAL; };
            float4 vert (appdata i) : SV_POSITION
            {
                float4 p = UnityObjectToClipPos(i.vertex);
                float3 vn = mul((float3x3)UNITY_MATRIX_IT_MV, i.normal);
                float2 off = normalize(mul((float2x2)UNITY_MATRIX_P, vn.xy) + 1e-6);
                p.xy += off * (_OutlinePx * 2.0 / 1024.0) * p.w;   // pixels -> clip space at a 1024 target
                return p;
            }
            fixed4 frag () : SV_Target { return _OutlineColor; }
            ENDCG
        }
    }
}
