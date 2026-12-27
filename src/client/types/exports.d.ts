// The exports of other resources that this one uses, by the name of the resource. So the calls are
// type-checked: `exports['bnana-phone-core'].sendToApp(name, data)`.
interface AmericasmClientExports extends AmericasmDefineExports<{
  'bnana-phone-core': import('@bnana-phone/contracts').CoreClientExports;
}> {}
