const $=id=>document.getElementById(id), generated={};
function serverCode(){return `-- SurvivalServer.server.lua | Script em ServerScriptService
local Players=game:GetService("Players")
local ReplicatedStorage=game:GetService("ReplicatedStorage")
local Workspace=game:GetService("Workspace")
local folder=ReplicatedStorage:FindFirstChild("SurvivalRemotes") or Instance.new("Folder")
folder.Name="SurvivalRemotes"; folder.Parent=ReplicatedStorage
local event=folder:FindFirstChild("GatherRequest") or Instance.new("RemoteEvent")
event.Name="GatherRequest"; event.Parent=folder
local inventory,last={},{}
local MAX_DISTANCE,COOLDOWN=18,0.6
local function setup(p) inventory[p]={Wood=0,Stone=0};p:SetAttribute("Wood",0);p:SetAttribute("Stone",0) end
Players.PlayerAdded:Connect(setup)
Players.PlayerRemoving:Connect(function(p) inventory[p]=nil;last[p]=nil end)
event.OnServerEvent:Connect(function(p,node)
 if typeof(node)~="Instance" or not node:IsA("BasePart") or not node:IsDescendantOf(Workspace) then return end
 local char=p.Character;local root=char and char:FindFirstChild("HumanoidRootPart")
 if not root or (root.Position-node.Position).Magnitude>MAX_DISTANCE then return end
 local now=os.clock();if last[p] and now-last[p]<COOLDOWN then return end;last[p]=now
 local kind=node:GetAttribute("ResourceType")
 if kind~="Wood" and kind~="Stone" then return end
 if node:GetAttribute("Depleted") then return end
 local data=inventory[p];if not data then return end
 local amount=math.clamp(node:GetAttribute("Amount") or 1,1,5)
 data[kind]=math.clamp(data[kind]+amount,0,999);p:SetAttribute(kind,data[kind])
 node:SetAttribute("Depleted",true);node.Transparency=1;node.CanCollide=false
 task.delay(20,function() if node and node.Parent then node.Transparency=0;node.CanCollide=true;node:SetAttribute("Depleted",false) end end)
end)
print("[Survival] Sistema de coleta iniciado.")
`}
function clientCode(){return `-- MobileController.client.lua | LocalScript em StarterPlayerScripts
local Players=game:GetService("Players")
local ReplicatedStorage=game:GetService("ReplicatedStorage")
local player=Players.LocalPlayer
local remote=ReplicatedStorage:WaitForChild("SurvivalRemotes"):WaitForChild("GatherRequest")
local gui=Instance.new("ScreenGui");gui.Name="SurvivalMobileUI";gui.ResetOnSpawn=false;gui.Parent=player:WaitForChild("PlayerGui")
local button=Instance.new("TextButton");button.Name="GatherButton";button.Size=UDim2.fromOffset(150,54);button.Position=UDim2.new(1,-170,1,-100);button.BackgroundColor3=Color3.fromRGB(40,130,95);button.TextColor3=Color3.new(1,1,1);button.TextScaled=true;button.Font=Enum.Font.GothamBold;button.Text="COLETAR";button.Parent=gui
Instance.new("UICorner",button).CornerRadius=UDim.new(0,14)
local function nearest()
 local char=player.Character;local root=char and char:FindFirstChild("HumanoidRootPart");if not root then return end
 local best,dist=nil,15
 for _,obj in ipairs(workspace:GetDescendants()) do if obj:IsA("BasePart") then local k=obj:GetAttribute("ResourceType");if (k=="Wood" or k=="Stone") and not obj:GetAttribute("Depleted") then local d=(root.Position-obj.Position).Magnitude;if d<dist then best,dist=obj,d end end end end
 return best
end
button.Activated:Connect(function() local target=nearest();if target then remote:FireServer(target);button.Text="ENVIADO" else button.Text="CHEGUE PERTO" end;task.delay(0.7,function() button.Text="COLETAR" end) end)
`}
function guide(){return `# ${$('gameName').value}
- Gênero: ${$('genre').selectedOptions[0].text}
- Plataforma: ${$('platform').value}
- Mapa: ${$('map').value}
- Visual: ${$('style').value}
- Ideias: ${$('details').value}
## Instalação
1. Abra uma experiência no Roblox Studio.
2. Crie um Script em ServerScriptService e cole SurvivalServer.server.lua.
3. Crie um LocalScript em StarterPlayer > StarterPlayerScripts e cole MobileController.client.lua.
4. Crie peças no Workspace e adicione atributos: ResourceType (String) = Wood ou Stone; Amount (Number) = 1.
5. Teste em servidor e dispositivo móvel; confira Output.
## Limite
Protótipo de coleta. Construção, crafting, salvamento e mundo aberto completo ainda não foram implementados nem testados.
`}
function generate(){generated.server=serverCode();generated.client=clientCode();generated.readme=guide();$('status').textContent='Projeto gerado';show()}
function show(){const k=$('fileSelect').value;$('output').textContent=generated[k]||'Gere o projeto primeiro.';$('hint').textContent=({server:'Script do servidor: ServerScriptService.',client:'LocalScript touch: StarterPlayerScripts.',readme:'Passos de instalação e teste.'})[k]}
$('generate').addEventListener('click',generate);$('fileSelect').addEventListener('change',show)
$('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('output').textContent);$('status').textContent='Copiado!'}catch(e){$('status').textContent='Copie manualmente'}})
$('download').addEventListener('click',()=>{const k=$('fileSelect').value,n=k==='server'?'SurvivalServer.server.lua':k==='client'?'MobileController.client.lua':'INSTALACAO.md',b=new Blob([$('output').textContent],{type:'text/plain'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();URL.revokeObjectURL(a.href)})
$('reset').addEventListener('click',()=>{ $('gameName').value='Ilha Selvagem';$('genre').value='survival';$('platform').selectedIndex=0;$('map').selectedIndex=0;$('style').selectedIndex=0;$('details').value='Coletar madeira e pedra, criar ferramentas, construir fundação, parede e porta. Interface touch para celular.';generate()})
generate();

const aiEndpoint=$('aiEndpoint'), aiPrompt=$('aiPrompt'), aiOutput=$('aiOutput');
if(aiEndpoint){aiEndpoint.value=localStorage.getItem('robloxAiEndpoint')||'';aiEndpoint.addEventListener('change',()=>localStorage.setItem('robloxAiEndpoint',aiEndpoint.value.trim()));}
$('askAI')?.addEventListener('click',async()=>{
 const endpoint=aiEndpoint?.value.trim(), prompt=aiPrompt?.value.trim(), button=$('askAI');
 if(!endpoint){aiOutput.textContent='Configure primeiro a URL pública do Cloudflare Worker. O backend está preparado no repositório, mas ainda precisa ser publicado.';return;}
 if(!prompt||prompt.length<8){aiOutput.textContent='Descreva o jogo com pelo menos 8 caracteres.';return;}
 button.disabled=true;button.textContent='A IA está trabalhando...';aiOutput.textContent='Enviando a descrição para o backend seguro...';
 try{
  const response=await fetch(endpoint.replace(/\\/$/,'')+'/api/ai/plan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt})});
  const data=await response.json();
  if(!response.ok)throw new Error(data.error||'Falha na API');
  aiOutput.textContent=data.result||'A IA não retornou texto.';
 }catch(error){aiOutput.textContent='Não foi possível usar a IA: '+error.message+'\\nConfira se o Worker foi publicado e se OPENAI_API_KEY foi configurada como secret.';}
 finally{button.disabled=false;button.textContent='Pedir à IA';}
});
