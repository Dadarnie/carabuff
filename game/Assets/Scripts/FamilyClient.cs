// Family mode is held out of v1 (src/v1.js): it needs a server. Define CARABUFF_FAMILY in Player Settings to build it back in;
// that also brings back the INTERNET permission.
#if CARABUFF_FAMILY
using System;
using System.Text;
using System.Threading.Tasks;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using UnityEngine;
using UnityEngine.Networking;

// M7: talks to the family's own Supabase project over its REST API (same tables and RPC as src/family.js and
// supabase/schema.sql). Anonymous account per phone; tokens are kept in the profile. Only weekly stats are shared.
public class FamilyClient
{
    readonly Carabuff.Engine.Profile p;
    public FamilyClient(Carabuff.Engine.Profile profile) { p = profile; }
    public bool Configured => !string.IsNullOrEmpty(p.sbUrl) && !string.IsNullOrEmpty(p.sbKey);
    string Base => p.sbUrl.TrimEnd('/');

    async Task<JToken> Send(string method, string path, object body = null, string prefer = null, bool auth = true)
    {
        using var req = new UnityWebRequest(Base + path, method) { downloadHandler = new DownloadHandlerBuffer() };
        if (body != null) { req.uploadHandler = new UploadHandlerRaw(Encoding.UTF8.GetBytes(JsonConvert.SerializeObject(body))); req.SetRequestHeader("Content-Type", "application/json"); }
        req.SetRequestHeader("apikey", p.sbKey);
        if (auth && p.sbToken != null) req.SetRequestHeader("Authorization", "Bearer " + p.sbToken);
        if (prefer != null) req.SetRequestHeader("Prefer", prefer);
        var op = req.SendWebRequest(); var tcs = new TaskCompletionSource<bool>(); op.completed += _ => tcs.SetResult(true); await tcs.Task;
        var text = req.downloadHandler.text;
        if (req.responseCode == 401 && auth && p.sbRefresh != null && path != "/auth/v1/token?grant_type=refresh_token") { await Refresh(); return await Send(method, path, body, prefer); }
        if (req.result != UnityWebRequest.Result.Success) throw new Exception(ErrorOf(text) ?? req.error);
        return string.IsNullOrWhiteSpace(text) ? null : JToken.Parse(text);
    }
    static string ErrorOf(string t) { try { var j = JObject.Parse(t); return (string)(j["message"] ?? j["msg"] ?? j["error_description"]); } catch { return null; } }

    void Keep(JToken s) { p.sbToken = (string)s["access_token"]; p.sbRefresh = (string)s["refresh_token"]; p.sbUser = (string)s["user"]?["id"]; Store.Save(); }
    async Task Refresh() => Keep(await Send("POST", "/auth/v1/token?grant_type=refresh_token", new { refresh_token = p.sbRefresh }, auth: false));

    public async Task SignIn()
    {
        if (p.sbToken != null) return;
        try { Keep(await Send("POST", "/auth/v1/signup", new { data = new { } }, auth: false)); }
        catch (Exception e) { throw new Exception("Sign-in failed. Turn on anonymous sign-ins in Supabase (see supabase/schema.sql). " + e.Message); }
    }

    public async Task<string> Create(string name, object me)
    {
        var code = Carabuff.Engine.Family.NewCode();
        await Send("POST", "/rest/v1/families", new { code, name }, "return=minimal");
        await Join(code, me); return code;
    }
    public async Task<string> Join(string code, object me)
    {
        var j = JObject.FromObject(me);
        var name = (string)await Send("POST", "/rest/v1/rpc/join_family", new { p_code = code, p_name = (string)j["name"], p_gentle = (bool)j["gentle"] });
        if (name == null) throw new Exception("No family has that code.");
        return name;
    }
    public Task Leave() => Send("DELETE", $"/rest/v1/members?id=eq.{p.sbUser}");
    public Task PushMe(object me) => Send("PATCH", $"/rest/v1/members?id=eq.{p.sbUser}", JObject.FromObject(me).Add2("updated_at", DateTime.UtcNow.ToString("o")), "return=minimal");
    public async Task<(JObject fam, JArray members, JArray cheers)> Load()
    {
        var fams = (JArray)await Send("GET", "/rest/v1/families?select=*");
        if (fams == null || fams.Count == 0) return (null, null, null);
        var members = (JArray)await Send("GET", "/rest/v1/members?select=*");
        var since = DateTime.UtcNow.AddDays(-7).ToString("o");
        var cheers = (JArray)await Send("GET", $"/rest/v1/cheers?select=*&created_at=gte.{UnityWebRequest.EscapeURL(since)}&order=created_at.desc&limit=50");
        return ((JObject)fams[0], members, cheers);
    }
    public Task Cheer(string familyCode, string toId, string kind) => Send("POST", "/rest/v1/cheers", new { family_code = familyCode, to_id = toId, kind }, "return=minimal");
}

static class JExt { public static JObject Add2(this JObject o, string k, string v) { o[k] = v; return o; } }

#endif
