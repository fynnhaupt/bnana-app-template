// The exports of other resources that this one uses, by the name of the resource. So the calls are
// type-checked: `exports['bnana-data'].registerApp(app)`.
interface AmericasmServerExports extends AmericasmDefineExports<{
  'bnana-data': import('@bnana/contracts').PublicExports;
}> {}
