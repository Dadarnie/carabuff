using Carabuff.Engine;
using Unity.InferenceEngine;
using UnityEngine;

// M8 form check: BlazePose landmark model (Unity's inference-engine-blaze-pose, Apache-2.0, lite) run on a centred
// square crop of the camera. Output: 33 MediaPipe landmarks (x, y 0..1, y down) for Engine.FormRules.
// The detector stage is skipped: the person stands in the middle of the frame, as the screen asks.
public class PoseRunner : System.IDisposable
{
    const int Size = 256;
    readonly Worker worker; readonly RenderTexture crop = new(Size, Size, 0); readonly Tensor<float> input = new(new TensorShape(1, Size, Size, 3));

    public PoseRunner()
    {
        var model = ModelLoader.Load(Resources.Load<ModelAsset>("Models/Pose/pose_landmarks_lite"));
        worker = new Worker(model, SystemInfo.supportsComputeShaders ? BackendType.GPUCompute : BackendType.CPU);
    }

    // Returns landmarks, or null when the model is not confident a person is there.
    // Mirroring does not matter: the form rules only use widths, depths and angles.
    public P2[] Run(Texture cam)
    {
        float s = Mathf.Min(cam.width, cam.height); var scale = new Vector2(s / cam.width, s / cam.height);
        var offset = new Vector2((1 - scale.x) / 2, (1 - scale.y) / 2);
        Graphics.Blit(cam, crop, scale, offset);
        TextureConverter.ToTensor(crop, input, new TextureTransform().SetTensorLayout(TensorLayout.NHWC));
        worker.Schedule(input);
        using var lm = (worker.PeekOutput(0) as Tensor<float>).ReadbackAndClone();
        using var flag = (worker.PeekOutput(1) as Tensor<float>).ReadbackAndClone();
        if (flag[0] < 0.5f) return null;
        var p = new P2[33];
        for (int i = 0; i < 33; i++) p[i] = new P2(lm[i * 5] / Size, lm[i * 5 + 1] / Size); // landmark model input is top-left origin
        return p;
    }
    public void Dispose() { worker?.Dispose(); input?.Dispose(); crop.Release(); }
}
