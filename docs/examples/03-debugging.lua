---@diagnostic disable: undefined-global, param-type-mismatch, inject-field
-- Debugging Example - simple script showing how to use print for debugging
-- Prints all tower names and their positions to console and debug.log

local debugging = {}

function debugging.OnUpdate()
    -- Print all towers names and their positions
    -- This will output to console and %cheat_dir%/debug.log
    for _, tower in pairs(Towers.GetAll()) do
        print(NPC.GetUnitName(tower), Entity.GetAbsOrigin(tower))
    end
end

return debugging
