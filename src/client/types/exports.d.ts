// The exports of other resources that this one uses, by the name of the resource. So the calls are
// type-checked: `exports['bnana-core'].sendToApp(name, data)`.
interface AmericasmClientExports extends AmericasmDefineExports<{
  'bnana-core': import('@bnana/contracts').CoreClientExports;
}> {}
