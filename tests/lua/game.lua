-- Stands in for the server of AmericasM in a Lua VM, and for `bnana-phone-data`. `game.ts` starts it.
--
-- It has only the functions that the script uses. One that is missing here fails the test with its name:
-- add it then, as AmericasM documents it.

fake = {}

local DATA = 'bnana-phone-data'

local handlers = {}
local netEvents = {}
local players = {}

-- What the tests set: 'running', 'old' without `registerApp`, or 'stopped'.
local dataState = 'running'

-- What the tests look at.
local apps = {}
local answers = {}
local news = {}
local printed = {}

function print(text)
  printed[#printed + 1] = text
end

function AddEventHandler(name, handler)
  handlers[name] = handlers[name] or {}
  table.insert(handlers[name], handler)
end

function RegisterNetEvent(name)
  netEvents[name] = true
end

function TriggerClientEvent(name, player, requestId, answer)
  -- To every client.
  if player == -1 then
    news[#news + 1] = name
    return
  end
  answers[#answers + 1] = { name = name, player = player, requestId = requestId, answer = answer }
end

function GetPlayerName(player)
  return players[player]
end

-- Any name is a function, as in the game: that it is missing shows only when it is called.
exports = setmetatable({}, {
  __index = function(_, resource)
    return setmetatable({}, {
      __index = function(_, name)
        return function(app)
          if resource ~= DATA or dataState == 'stopped' then
            error("resource '" .. resource .. "' is not loaded")
          end
          if name ~= 'registerApp' or dataState == 'old' then
            error("export '" .. resource .. ':' .. name .. "' not found")
          end
          apps[#apps + 1] = app
          return true
        end
      end
    })
  end
})

--------------------------------------------------------------------------------
-- For `game.ts`

function fake.run(resourceName, code)
  function GetCurrentResourceName()
    return resourceName
  end

  -- Functions of the game begin with a capital letter.
  setmetatable(_G, {
    __index = function(_, name)
      if type(name) == 'string' and name:find('^%u') then
        error('There is no ' .. name .. ' on the server of the fake game')
      end
    end
  })
  assert(load(code, '@server.lua', 't'))()
end

function fake.connect(player, name)
  players[player] = name
end

function fake.setData(state)
  dataState = state
end

--- The restart of any resource, of which each one hears.
function fake.startResource(name)
  for _, handler in ipairs(handlers.onResourceStart or {}) do
    handler(name)
  end
end

--- A net event from the client of a player.
function fake.send(player, name, ...)
  assert(netEvents[name], name .. ' is no net event')
  source = player
  for _, handler in ipairs(handlers[name] or {}) do
    handler(...)
  end
  source = nil
end

function fake.getApps()
  return apps
end

function fake.getAnswers()
  return answers
end

function fake.getNews()
  return news
end

function fake.getPrinted()
  return printed
end
