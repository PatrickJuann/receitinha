import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'
import * as ImagePicker from 'expo-image-picker'
import { avisa } from './kit'

// tira ou escolhe a foto e devolve uma cópia leve, já sem a localização
export const pegarFoto = async (de: 'camera' | 'galeria', lado = 1600): Promise<string | null> => {
  if (de === 'camera') {
    const ok = await ImagePicker.requestCameraPermissionsAsync()
    if (!ok.granted) { avisa('Libere a câmera nos ajustes do celular para tirar a foto.'); return null }
  }
  const o: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1, exif: false }
  const r = de === 'camera' ? await ImagePicker.launchCameraAsync(o) : await ImagePicker.launchImageLibraryAsync(o), f = r.assets?.[0]
  if (r.canceled || !f) return null
  const c = ImageManipulator.manipulate(f.uri), maior = Math.max(f.width, f.height)
  if (maior > lado) c.resize(f.width >= f.height ? { width: lado } : { height: lado })
  return (await (await c.renderAsync()).saveAsync({ compress: 0.8, format: SaveFormat.JPEG })).uri
}
