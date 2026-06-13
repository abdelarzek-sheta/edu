// Use a local variable instead of assigning to an imported binding
let DataSource: any;

try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const requireFunc = eval('require') as any;
  DataSource = requireFunc('typeorm').DataSource;
} catch (e) {
  // Fallback minimal shim so this file can be loaded in environments without typeorm.
  // The shim accepts the same constructor signature but does nothing.
  // NOTE: When running the app for real, install 'typeorm' so the real DataSource is used.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  DataSource = class {
    constructor(_opts: any) { }
  };
}

export { DataSource };
