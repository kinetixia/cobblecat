-- streetsmith: finishes an imported street. Paste all of this into Studio's Command Bar and press Enter.
-- It only touches the imported model, its data folder and Lighting. Undo works.
local Http, History = game:GetService("HttpService"), game:GetService("ChangeHistoryService")
local LOOK = {
	wall = { "Plaster", true }, trim = { "Limestone", true }, roof = { "ClayRoofTiles", true }, cap = { "Metal", true },
	glass = { "Glass", false, 0.22 }, metal = { "Metal", false }, wood = { "Wood", false }, asphalt = { "Asphalt", false }, stone = { "Cobblestone", false },
	pavement = { "Pavement", false }, kerb = { "Concrete", false }, paint = { "SmoothPlastic", false }, grass = { "Grass", false }, leaf = { "LeafyGrass", true }, light = { "SmoothPlastic", false },
	brick = { "Brick", true }, concrete = { "Concrete", true }, limestone = { "Limestone", true },
}
local missed = {}
local function set(object, name, value)
	local ok = pcall(function() object[name] = value end)
	if not ok then missed[object.ClassName .. "." .. name] = true end
end
local function make(class, name, parent)
	local object = Instance.new(class)
	object.Name = name
	object.Parent = parent
	return object
end

local folder
for _, child in workspace:GetChildren() do
	if child:GetAttribute("StreetsmithData") then folder = child end
end
assert(folder, "Insert the -data.rbxmx file first (right-click Workspace, Insert from File).")
local chunks = {}
for _, value in folder:GetChildren() do chunks[tonumber(value.Name)] = value.Value end
local data = Http:JSONDecode(table.concat(chunks))

local found, source = {}, nil
for _, object in workspace:GetDescendants() do
	if object:IsA("MeshPart") and data.mid[object.Name] and not object:GetAttribute("StreetsmithDone") then
		assert(not found[object.Name], "The model was imported twice. Delete one copy and run this again.")
		found[object.Name] = object
	end
end
local lost = {}
for name in data.mid do
	if not found[name] then table.insert(lost, name) end
end
assert(#lost == 0, `{#lost} meshes are missing, for example {lost[1]}. Import the .glb file with Merge Meshes turned off.`)

-- The importer may move or turn the model. Two far apart meshes tell how to put it back.
local a, b = data.probe[1], data.probe[2]
local function at(list) return Vector3.new(list[1], list[2], list[3]) end
local wantA, wantB, isA, isB = at(data.mid[a]), at(data.mid[b]), found[a].Position, found[b].Position
local want, is = (wantB - wantA) * Vector3.new(1, 0, 1), (isB - isA) * Vector3.new(1, 0, 1)
local ratio = is.Magnitude / want.Magnitude
assert(math.abs(ratio - 1) < 0.01, `The model came in {string.format("%.3f", ratio)} times too large. Import it again with Scale Unit set to Studs.`)
local turn = math.atan2(is.Z, is.X) - math.atan2(want.Z, want.X)
local fix = CFrame.new(wantA) * CFrame.Angles(0, turn, 0) * CFrame.new(-isA)

local recording = History:TryBeginRecording("streetsmith setup")
local root = make("Model", data.name, workspace)
root:SetAttribute("Credit", data.credit)
root:SetAttribute("SeaLevel", data.sea) -- metres above the sea at height 0
local areas, kits, old = {}, {}, {}
for _, name in { "Buildings", "Street", "Objects", "Roads", "Ground", "Signs" } do areas[name] = make("Folder", name, root) end

local function dress(part, kind)
	local look = LOOK[kind]
	set(part, "Material", Enum.Material[look[1]])
	set(part, "Color", Color3.new(1, 1, 1)) -- the real colours are stored in the mesh
	set(part, "Reflectance", look[3] or 0)
	set(part, "CastShadow", look[2])
	set(part, "Anchored", true)
	for _, name in { "CanCollide", "CanTouch", "CanQuery" } do set(part, name, false) end
	set(part, "CollisionFidelity", Enum.CollisionFidelity.Box)
	set(part, "RenderFidelity", Enum.RenderFidelity.Automatic)
	part:SetAttribute("StreetsmithDone", true)
end
for name, part in found do
	if part.Parent and part.Parent:IsA("Model") then old[part.Parent] = true end
	part.CFrame = fix * part.CFrame
end
local function block(parent, name, box)
	local part = make("Part", name, parent)
	part.Size = Vector3.new(box[4], box[5], box[6])
	part.CFrame = CFrame.new(box[1], box[2], box[3]) * CFrame.Angles(0, math.rad(box[7]), 0)
	part.Anchored, part.Transparency, part.CanTouch, part.CastShadow = true, 1, false, false
	return part
end
for index, item in data.buildings do
	local model = make("Model", item.name, areas.Buildings)
	for key, value in item.info do model:SetAttribute(key, value) end
	for _, piece in item.parts do
		dress(found[piece[1]], piece[2])
		found[piece[1]].Parent = model
	end
	-- Players and cars hit a few plain invisible blocks, never the detailed meshes.
	for _, box in item.boxes do block(model, "Wall", box) end
	model:AddTag("SmithBuilding")
	set(model, "LevelOfDetail", Enum.ModelLevelOfDetail.SLIM)
	if index % 25 == 0 then task.wait() end
end
for _, piece in data.street do
	dress(found[piece[1]], piece[2])
	found[piece[1]].Parent = areas.Street
end
for name, pieces in data.kit do
	local model = Instance.new("Model")
	model.Name = name
	for _, piece in pieces do
		dress(found[piece[1]], piece[2])
		found[piece[1]].Parent = model
	end
	local size = data.body[name]
	block(model, "Body", { 0, size[2] / 2, 0, size[1], size[2], size[3], 0 })
	model:SetAttribute("Kind", (string.gsub(name, "%d", "")))
	model:AddTag("SmithProp")
	model.WorldPivot = CFrame.new()
	kits[name] = model
end
for _, place in data.places do
	local copy = kits[place[1]]:Clone()
	if place[6] ~= 1 then copy:ScaleTo(place[6]) end
	copy:PivotTo(CFrame.new(place[2], place[3], place[4]) * CFrame.Angles(0, math.rad(place[5]), 0))
	copy.Parent = areas.Objects
end
for _, model in kits do model:Destroy() end

-- Feet and wheels touch plain invisible blocks that follow the slopes. Each has the material of what is drawn above it.
local function slab(row, name, material, tag, parent, index)
	local right, back = Vector3.new(1, row[7], 0).Unit, Vector3.new(0, row[8], 1).Unit
	local part = make("Part", name, parent)
	part.Size = Vector3.new(row[4], 4, row[5])
	part.CFrame = CFrame.new(row[1], row[2], row[3]) * CFrame.Angles(0, math.rad(row[6]), 0) * CFrame.fromMatrix(Vector3.zero, right, back:Cross(right).Unit) * CFrame.new(0, -2, 0)
	part.Anchored, part.Transparency, part.CanTouch, part.CastShadow, part.Material = true, 1, false, false, material
	part:AddTag(tag)
	if index % 1000 == 0 then task.wait() end
end
for index, row in data.roads do slab(row, "Road", if row[9] then Enum.Material.Cobblestone else Enum.Material.Asphalt, "SmithRoad", areas.Roads, index) end
for index, row in data.ground do slab(row, "Pavement", Enum.Material.Pavement, "SmithGround", areas.Ground, index) end
for _, sign in data.signs do
	local part = make("Part", "Sign", areas.Signs)
	part.Size = Vector3.new(sign[5], sign[6], 0.05)
	part.CFrame = CFrame.new(sign[2], sign[3], sign[4]) * CFrame.Angles(0, math.rad(sign[7]), 0)
	part.Anchored, part.Transparency, part.CanCollide, part.CanTouch, part.CanQuery, part.CastShadow = true, 1, false, false, false, false
	local gui = make("SurfaceGui", "Text", part)
	gui.Face, gui.SizingMode, gui.PixelsPerStud, gui.LightInfluence, gui.MaxDistance = Enum.NormalId.Back, Enum.SurfaceGuiSizingMode.PixelsPerStud, 40, 1, 220
	local label = make("TextLabel", "Text", gui)
	label.Size, label.BackgroundTransparency, label.TextScaled, label.Text = UDim2.fromScale(1, 1), 1, true, sign[1]
	label.FontFace = Font.new("rbxasset://fonts/families/Merriweather.json", Enum.FontWeight.Bold)
	label.TextColor3 = if sign[8] then Color3.fromRGB(35, 32, 28) else Color3.fromRGB(236, 230, 215)
end
for model in old do
	if model.Parent and #model:GetChildren() == 0 then model:Destroy() end
end
folder:Destroy()

-- Daylight with the sun where it really stands over this city.
local Lighting = game:GetService("Lighting")
set(Lighting, "LightingStyle", Enum.LightingStyle.Realistic)
for name, value in { GeographicLatitude = data.latitude, ClockTime = 10.5, Brightness = 2.6, EnvironmentDiffuseScale = 1, EnvironmentSpecularScale = 1, ShadowSoftness = 0.15, ExposureCompensation = 0.05, GlobalShadows = true } do set(Lighting, name, value) end
set(Lighting, "Ambient", Color3.fromRGB(62, 66, 74))
set(Lighting, "OutdoorAmbient", Color3.fromRGB(104, 110, 120))
local function effect(class, props)
	local object = Lighting:FindFirstChildOfClass(class) or make(class, class, Lighting)
	for name, value in props do set(object, name, value) end
end
effect("Atmosphere", { Density = 0.27, Offset = 0.1, Glare = 0.15, Haze = 1.3, Color = Color3.fromRGB(205, 214, 226), Decay = Color3.fromRGB(120, 130, 146) })
effect("BloomEffect", { Intensity = 0.25, Size = 18, Threshold = 1.6 })
effect("ColorCorrectionEffect", { Contrast = 0.08, Saturation = -0.06, TintColor = Color3.fromRGB(255, 251, 244) })
effect("SunRaysEffect", { Intensity = 0.03, Spread = 0.6 })
if recording then History:FinishRecording(recording, Enum.FinishRecordingOperation.Commit) end

local counts = {}
for _, object in root:GetDescendants() do counts[object.ClassName] = (counts[object.ClassName] or 0) + 1 end
print(`streetsmith: {#data.buildings} buildings, {counts.MeshPart or 0} meshes, {counts.Part or 0} plain blocks.`)
if not workspace.StreamingEnabled then warn("Turn on StreamingEnabled in the Workspace properties. Distant buildings need it to become light.") end
for name in missed do warn(`Studio did not accept {name}. Set it by hand if you need it.`) end
