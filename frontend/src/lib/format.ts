export function money(value: number) {
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    maximumFractionDigits: 0,
  }).format(value);
}

export function dateTime(value: string) {
  return new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function categoryName(value: string) {
  const map: Record<string, string> = {
    CPU: "ซีพียู",
    GPU: "การ์ดจอ",
    RAM: "แรม",
    SSD: "SSD",
    Mainboard: "เมนบอร์ด",
    PSU: "พาวเวอร์ซัพพลาย",
    Case: "เคส",
    Monitor: "จอภาพ",
    Keyboard: "คีย์บอร์ด",
    Mouse: "เมาส์",
  };

  return map[value] ?? value;
}

export function orderStatus(value: string) {
  const map: Record<string, string> = {
    pending_payment: "รอชำระเงิน",
    paid: "ชำระเงินแล้ว",
    preparing: "กำลังเตรียมสินค้า",
    shipping: "กำลังจัดส่ง",
    completed: "สำเร็จ",
    cancelled: "ยกเลิก",
  };

  return map[value] ?? value;
}

export function paymentMethod(value: string) {
  const map: Record<string, string> = {
    bank_transfer: "โอนผ่านธนาคาร",
    cash_on_delivery: "เก็บเงินปลายทาง",
  };

  return map[value] ?? value;
}

export function usageType(value: string) {
  const map: Record<string, string> = {
    gaming: "เล่นเกม",
    coding: "เขียนโค้ด",
    ai_work: "งาน AI",
    office: "งานเอกสาร",
    editing: "ตัดต่อ",
    mixed: "ใช้งานผสม",
  };

  return map[value] ?? value;
}

export function specificationLabel(value: string) {
  const map: Record<string, string> = {
    accessory_in_box: "Accessory in Box",
    accessories: "Accessories",
    adaptive_sync: "Adaptive Sync",
    argb: "ARGB",
    aspect_ratio: "Aspect Ratio",
    audio_channels: "Audio Channels",
    base_frequency: "Base Frequency",
    battery_life: "Battery Life",
    bit_support: "64Bit Support",
    boost_clock: "Boost Clock",
    brand: "Brand",
    brightness: "Brightness",
    bus_standards: "Bus Standards",
    capacity: "Capacity",
    capacity_gb: "Capacity",
    cas_latency: "Cas Latency",
    chipset: "Chipset",
    color: "Color",
    color_gamut: "Color Gamut",
    connectivity: "Connectivity",
    continuous_power_w: "Continuous Power",
    contrast_ratio: "Contrast Ratio",
    cores: "Cores",
    cores_threads: "Cores/Threads",
    cpu_connector: "CPU Connector",
    cpu_cooler: "CPU Cooler",
    cpu_cooler_support: "CPU Cooler Support",
    cpu_socket: "CPU Socket",
    cpu_support: "CPU Support",
    cuda_cores: "CUDA Cores",
    default_tdp: "Default TDP",
    dimension: "Dimension",
    dimensions: "Dimensions",
    display_color: "Display Color",
    display_port: "Display Port",
    display_size: "Display Size",
    display_surface: "Display Surface",
    drive_bays_support: "Drive Bays Support",
    efficiency: "Efficiency",
    energy_efficient: "Energy Efficient",
    expansion_slots: "Expansion Slots",
    fan_installment: "Fan Installment",
    fan_size: "Fan Size",
    fan_support: "Fan Support",
    flicker_free: "Flicker Free",
    form_factor: "Form Factor",
    front_io: "Front I/O",
    gpu_model: "GPU Model",
    gpu_series: "GPU Series",
    graphics_models: "Graphics Models",
    hdmi_port: "HDMI Port",
    hdr_support: "HDR Support",
    input_current: "Input Current",
    input_frequency: "Input Frequency",
    input_voltage: "Input Voltage",
    interface: "Interface",
    l2_cache: "L2 Cache",
    l3_cache: "L3 Cache",
    lan_chipset: "LAN Chipset",
    lan_speed: "LAN Speed",
    language: "Language",
    lighting: "Lighting",
    localization: "Localization",
    low_blue_light: "Low Blue Light",
    macro_keys: "Macro Keys",
    mainboard_support: "Mainboard Support",
    material: "Material",
    max_memory: "Max Memory",
    max_resolution: "Max Digital Resolution",
    max_turbo_frequency: "Max Turbo Frequency",
    maximum_turbo_power: "Maximum Turbo Power",
    mb_connector: "MB Connector",
    mechanical: "Mechanical",
    memory: "Memory Size",
    memory_clock: "Memory Clock",
    memory_color: "Memory Color",
    memory_capacity: "Memory Capacity",
    memory_interface: "Memory Interface",
    memory_series: "Memory Series",
    memory_slots: "Memory Slots",
    memory_type: "Memory Type",
    model: "Model",
    modular: "Modular",
    molex_connector: "Molex Connector",
    number_of_buttons: "Number of Buttons",
    onboard_audio_chipset: "Onboard Audio Chipset",
    onboard_graphics: "Onboard Graphics",
    open_gl: "OpenGL",
    panel: "Panel",
    panel_size: "Panel Size",
    pcie_connector: "PCIe Connector",
    pcie5: "PCIe 5",
    pixel_pitch: "Pixel Pitch",
    power_connector: "Power Connector",
    power_consumption: "Power Consumption",
    power_pin: "Power Pin",
    power_requirement: "Power Requirement",
    power_supply_support: "Power Supply Support",
    processor_number: "Processor Number",
    protections: "Protections",
    radiator_support: "Radiator Support",
    ram_type: "Memory Type",
    read_speed: "Read Speed",
    rear_panel_io: "Rear Panel I/O",
    recommended_psu: "Recommended PSU",
    refresh_rate: "Refresh Rate",
    resolution: "Resolution",
    resolution_type: "Resolution Type",
    response_time: "Response Time",
    sata_connector: "SATA Connector",
    screen_curvature: "Screen Curvature",
    sensor_resolution: "Sensor Resolution",
    series: "Series",
    signal_frequency: "Signal Frequency",
    size: "Size",
    size_inch: "Size",
    socket: "Socket Type",
    socket_type: "Socket Type",
    spd_voltage: "SPD Voltage",
    speed: "Speed",
    scroll_wheel: "Scroll Wheel",
    storage: "Storage",
    switch_name: "Switch Name",
    switch_type: "Switch Type",
    tested_latency: "Tested Latency",
    threads: "Threads",
    tilt_scroll_function: "Tilt Scroll Function",
    type: "Type",
    usage: "Usage",
    vga_support: "VGA Support",
    viewing_angle: "Viewing Angle",
    warranty: "Warranty",
    watt: "Watt",
    wattage: "Watt",
    weight: "Weight",
    wired_wireless: "Wired/Wireless",
    wireless: "Wireless",
    write_speed: "Write Speed",
  };

  return map[value] ?? value.replaceAll("_", " ");
}

export function specificationValue(key: string, value: unknown) {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (key === "vram_gb") return `${value}GB`;
  if (key === "capacity_gb") return Number(value) >= 1000 ? `${Number(value) / 1000}TB` : `${value}GB`;
  if (key === "wattage" || key === "recommended_psu") return `${value}W`;
  if (key === "refresh_rate") return `${value}Hz`;
  if (key === "size_inch") return `${value} inch`;

  return String(value);
}
