# Camp
Table to work with CCamp.CCamp extends CEntity

Camp.GetType(camp: CCamp) -> integer
  Returns the camp type.
  camp: The camp to check.
Camp.GetCampBox(camp: CCamp) -> {min:Vector, max:Vector}
  Returns camp box as a table with min and max fields(Vector).
  camp: The camp to check.
Camp.GetKnownStackCount(camp: CCamp) -> integer
  Известное команде число дополнительных стаков. При отсутствии данных возвращает 0. По нулю нельзя судить о наличии крипов.
Camp.IsKnownClear(camp: CCamp) -> boolean
  true, если команда считает лагерь зачищенным. false возможен и при отсутствии данных.
  Оба метода используют данные команды локального игрока. В тумане войны они могут устареть. Выбор стороны наблюдателя не поддерживается.
