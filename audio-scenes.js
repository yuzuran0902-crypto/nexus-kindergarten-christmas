const aliases={
  bright_kindergarten:"daily",christmas_preparation:"daily",warm_teamwork:"daily",gentle_letter:"daily",
  restaurant_dining:"restaurant",sports:"sports",sports_day:"sports",
  christmas_party:"christmas",fight_resolution:"santa_story",after_party:"ending",
  sunset:"sunset",chapter_bells:"daily"
};

const chapterTracks={
  chapter_6:"seniors",chapter_7:"sports",chapter_9:"christmas",chapter_final:"ending",interlude:"sunset"
};
const beforeBattle=new Set(["fight_01","fight_02","fight_crumb_reply","fight_crumb_obenjo","fight_03","fight_03b","fight_04","fight_volde_chef"]);
const silent=new Set(["steak_09","steak_pause","steak_react_01","steak_react_02","steak_react_03","steak_react_04",
  "steak_react_05","steak_drama","steak_drama_reply","steak_choice","steak_report","steak_alone","work_bill",
  "party_07","party_tasting_pause","party_08","work_star_flash","party_santa_worry","party_santa_water",
  "santa_pause","santa_pause_room","nishida_door","nishida_santa_entrance"]);
const seniors=/^(older_recess_|older_free_|tr_recess_day1$|tr_free_time_day1$|work_decor_|c6_|decorate_|older_team_|older_.*result|work_performance$)/;

// Entry cues work both during normal progress and when reconstructing older saves.
export function musicFor(node,id,state){
  if(silent.has(id)||id.startsWith("steak_bite_callback_"))return {track:null,hard:true};
  if(node.sceneCut==="dayEnd")return {track:null};
  if(node.type==="chapter")return {track:chapterTracks[id]??"daily"};
  if(id==="tr_day2")return {track:"seniors"};
  if(seniors.test(id))return {track:"seniors"};
  if(/^(tr_restaurant$|steak_0[1-8]$|steak_bite_0)/.test(id))return {track:"restaurant"};
  if(/^(work_sports_|work_match$|tr_sports$|sports_)/.test(id))return {track:"sports"};
  if(id==="party_volde_chef"||beforeBattle.has(id))return {track:"trouble"};
  if(id==="fight_santa_stands"||id==="santa_speech"||id.startsWith("santa_words_"))return {track:"santa_story"};
  if(/^(fight_|work_fight_|work_final_response$)/.test(id))return {track:"battle"};
  if(/^(tr_party$|work_opening_|work_show_|work_star_display$|party_0[1-6]$|party_santa_(voice|children|listen)$|party_akane_realization$|party_reindeer_|party_photo_frames$|party_frame_|nishida_0[1-4](?:_.*)?$)/.test(id))return {track:"christmas"};
  if(/^(tr_after_school$|work_interlude_|interlude_|smoking1_|work_hats|ending_(invite|join|01)$)/.test(id))return {track:"sunset"};
  if(/^(tr_final$|work_makeup_|work_final_(tidy|return)$|older_farewell_|final_before_|ending_|report$|letter_intro$|letters_end$)/.test(id))return {track:"ending"};
  if(/^(calpis_0[1-3]$|calpis_choice$|calpis_later$|calpis_scold_|work_calpis_own_miss$|craft_explosion$)/.test(id))return {track:"trouble"};
  if(/^(work_restaurant_intro$|work_back_|work_calpis_rescue$|work_belong_)/.test(id))return {track:"daily"};
  if(node.bgm!==undefined)return {track:aliases[node.bgm]??node.bgm};
  return {track:state.musicTrack===undefined?"daily":state.musicTrack};
}

const sceneEffects={
  steak_09:"event_impact",calpis_01:"event_spill",party_06:"event_cake",
  start_class_03:"snicker",older_recess_07:"surprise",work_craft_intro_04:"idea",
  fight_05:"snicker",party_volde_chef:"snicker",c6_after_06:"led",c8_after_08:"led",work_star_flash:"led",
  nishida_door:"door",report:"report"
};

export function entryCue(node,id,cursor){
  return node.audioPages?.[cursor]?.se??(cursor===0?
    (sceneEffects[id]??(node.type==="chapter"?"chapter":node.se)):null);
}

export function silentDialogue(id){
  return silent.has(id)||id.startsWith("steak_bite_callback_")||id==="fight_santa_stands"||id==="santa_words_01";
}
